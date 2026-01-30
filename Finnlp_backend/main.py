# ------------------ BEGIN: tqdm notebook safe-patch ------------------
# Patch notebook tqdm to be safe in non-notebook (server) environments.
# Place this at the VERY TOP of main.py *before any other imports*.
import importlib
try:
    nb = importlib.import_module("tqdm.notebook")
    std = importlib.import_module("tqdm.std")
    # If notebook tqdm is missing `disp`, add a safe delegate.
    if not hasattr(nb.tqdm, "disp"):
        def _safe_disp(self, *a, **kw):
            return getattr(std.tqdm, "disp", lambda *a, **kw: None)(self, *a, **kw)
        nb.tqdm.disp = _safe_disp
    # Ensure fallback to std.tqdm if notebook tqdm is problematic
    try:
        # if nb.tqdm is a notebook-specific class, fallback to std.tqdm for safety
        if getattr(nb.tqdm, "__name__", "").startswith("tqdm_notebook"):
            nb.tqdm = std.tqdm
    except Exception:
        pass
except Exception:
    # If import fails, ignore — normal tqdm imports will be used later.
    pass
# ------------------- END: tqdm notebook safe-patch -------------------
from fastapi import FastAPI, Query , HTTPException
from fastapi.responses import JSONResponse, FileResponse
import pandas as pd
import os
import json # Import the json module
import finnlp
import finnhub # Add this import statement
from datetime import datetime, timedelta
from pydantic import BaseModel

from finnlp.data_sources.news.akshare_cctv import Akshare_cctv
from finnlp.data_sources.news.finnhub_date_range import Finnhub_Date_Range
from finnlp.data_sources.news.cnbc_streaming import CNBC_Streaming
from finnlp.data_sources.news.yahoo_streaming import Yahoo_Date_Range  
from fastapi.middleware.cors import CORSMiddleware

from finnlp.data_sources.social_media.reddit_streaming import Reddit_Streaming
from finnlp.data_sources.social_media.twitter_date_range import Twitter_Date_Range

from data_sources.company_announcement.juchao import Juchao_Announcement
from data_sources.company_announcement.sec import SEC_Announcement
from datasets import load_dataset # Import the load_dataset function

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "*"],  # or specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# Root
# =========================
@app.get("/")
def root():
    return {"message": "FinNLP News API is running!"}

@app.get("/cctv-news/download")
async def download_cctv_news():
    file_path = "cctv_news_2023-01-01_2023-01-03.csv"  # or dynamically get path
    if os.path.exists(file_path):
        return FileResponse(file_path, filename=os.path.basename(file_path), media_type='text/csv')
    else:
        return {"error": "File not found"}
    

@app.get("/cctv-news")
def get_cctv_news(
    start_date: str = Query((datetime.today() - timedelta(days=7)).strftime("%Y-%m-%d"), description="Start date in YYYY-MM-DD"),
    end_date: str = Query(datetime.today().strftime("%Y-%m-%d"), description="End date in YYYY-MM-DD"),
    download: bool = Query(False),
    full_data: bool = Query(False, description="If true, return all data instead of a preview")
):
    try:
        downloader = Akshare_cctv()
        downloader.download_news(start_date, end_date)
        df = downloader.dataframe
        file_path = f"cctv_news_{start_date}_{end_date}.csv"
        df.to_csv(file_path, index=False, encoding="utf-8")

        if download:
            return FileResponse(path=file_path, filename=os.path.basename(file_path), media_type="text/csv")

        if full_data:
            return {
                "message": f"CCTV news downloaded successfully for {start_date} to {end_date}",
                "rows": len(df),
                "csv_file": os.path.basename(file_path),
                "data": df.to_dict(orient="records")
            }

        return {
            "message": f"CCTV news downloaded successfully for {start_date} to {end_date}",
            "rows": len(df),
            "csv_file": os.path.basename(file_path),
            "preview": df.head(10).to_dict(orient="records")
        }
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)


# =========================
# 2. FINNHUB GENERAL NEWS
# =========================
@app.get("/finnhub-news")
def get_finnhub_news(
    stock: str = Query(None, description="Optional stock ticker symbol for company news, e.g., AAPL"),
    start_date: str = Query(None, description="Start date in YYYY-MM-DD (defaults to 30 days ago if stock is provided)"),
    end_date: str = Query(None, description="End date in YYYY-MM-DD (defaults to today if stock is provided)"),
    full_data: bool = Query(False, description="If true, return all data instead of a preview")
):
    try:
        api_key = "d2hd2r1r01qon4ebkv8gd2hd2r1r01qon4ebkv90"
        client = finnhub.Client(api_key=api_key)

        if stock:
            _end_date = end_date if end_date else datetime.today().strftime("%Y-%m-%d")
            _start_date = start_date if start_date else (datetime.today() - timedelta(days=30)).strftime("%Y-%m-%d")
            # Fetch company news for a specific stock within the specified date range
            res = client.company_news(stock, _from=_start_date, to=_end_date)
            file_prefix = stock.lower()
            message_suffix = f"for {stock} from {_start_date} to {_end_date}"
        else:
            # Fetch general news (no date range for general news in Finnhub API)
            res = client.general_news("general", min_id=None)
            file_prefix = "general"
            message_suffix = ""

        df = pd.DataFrame(res)

        if df.empty:
            return JSONResponse(
                status_code=404,
                content={"error": f"No Finnhub news found {message_suffix}."}
            )

        if "datetime" in df.columns:
            df["datetime"] = pd.to_datetime(df["datetime"], unit="s")

        # Clean invalid values (NaN, inf, -inf) so JSON can handle it
        df = df.replace([float("inf"), float("-inf")], None)
        df = df.where(pd.notnull(df), None)

        # Save to CSV
        file_path = f"{file_prefix}_news.csv"
        df.to_csv(file_path, index=False, encoding="utf-8")

        if full_data:
            return {
                "message": f"Finnhub news downloaded successfully {message_suffix}",
                "rows": len(df),
                "csv_file": os.path.abspath(file_path),
                "data": df.to_dict(orient="records")
            }

        return {
            "message": f"Finnhub news downloaded successfully {message_suffix}",
            "rows": len(df),
            "csv_file": os.path.abspath(file_path),
            "preview": df.head(10).to_dict(orient="records")
        }
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)


# =========================
# 3. AAPL NEWS (Finnhub_Date_Range)
# =========================
@app.get("/aapl-news")
def get_aapl_news(
    stock: str = Query(..., description="Stock ticker symbol, e.g., AAPL"),
    start_date: str = Query((datetime.today() - timedelta(days=30)).strftime("%Y-%m-%d"), description="Start date in YYYY-MM-DD"),
    end_date: str = Query(datetime.today().strftime("%Y-%m-%d"), description="End date in YYYY-MM-DD"),
    full_data: bool = Query(False, description="If true, return all data instead of a preview")
):
    try:
        api_key = "d2hd2r1r01qon4ebkv8gd2hd2r1r01qon4ebkv90"
        downloader = Finnhub_Date_Range(args={"token": api_key})

        # Download news for the specified stock
        downloader.download_date_range_stock(
            start_date=start_date,
            end_date=end_date,
            stock=stock
        )

        df = downloader.dataframe
        if df.empty:
            return JSONResponse(
                status_code=404,
                content={"error": f"No {stock} news found between {start_date} and {end_date}"}
            )

        # Save to CSV using the dynamic stock symbol
        file_path = f"{stock.lower()}_news_{start_date}_to_{end_date}.csv"
        df.to_csv(file_path, index=False, encoding="utf-8-sig")

        if full_data:
            return {
                "message": f"{stock} news downloaded successfully ({start_date} → {end_date})",
                "rows": len(df),
                "csv_file": os.path.abspath(file_path),
                "data": df.to_dict(orient="records")
            }

        return {
            "message": f"{stock} news downloaded successfully ({start_date} → {end_date})",
            "rows": len(df),
            "csv_file": os.path.abspath(file_path),
            "preview": df.head(10).to_dict(orient="records")
        }
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)
@app.get("/cnbc-news")
def get_cnbc_news(
    stock: str = Query(..., description="Stock ticker symbol or keyword for CNBC, e.g., AAPL or 'AI Trends'"),
    start_date: str = Query(None, description="Optional start date in YYYY-MM-DD to filter news"),
    end_date: str = Query(None, description="Optional end date in YYYY-MM-DD to filter news"),
    rounds: int = Query(3, description="Number of pages to fetch"),
    delay: float = Query(0.5, description="Delay between requests in seconds"),
    full_data: bool = Query(False, description="If true, return all data instead of a preview")
):
    try:
        downloader = CNBC_Streaming()
        downloader.download_streaming_search(keyword=stock, rounds=rounds, delay=delay)
        df = downloader.dataframe.reset_index(drop=True)

        if start_date:
            df['datePublished'] = pd.to_datetime(df['datePublished'])
            start_datetime = datetime.strptime(start_date, "%Y-%m-%d")
            df = df[df['datePublished'] >= start_datetime]

        if end_date:
            df['datePublished'] = pd.to_datetime(df['datePublished'])
            end_datetime = datetime.strptime(end_date, "%Y-%m-%d")
            df = df[df['datePublished'] <= end_datetime]

        if df.empty:
            return JSONResponse(
                status_code=404,
                content={"error": f"No CNBC news found for '{stock}'"}
            )

        # Clean invalid values (NaN, inf, -inf) so JSON can handle it
        df = df.replace([float("inf"), float("-inf")], None)
        df = df.where(pd.notnull(df), None) # Replace remaining NaN with None

        # Save to CSV
        file_path = f"cnbc_news_{stock}{'_from_' + start_date if start_date else ''}{'_to_' + end_date if end_date else ''}.csv"
        df.to_csv(file_path, index=False, encoding="utf-8")

        if full_data:
            return {
                "message": f"CNBC news for '{stock}' downloaded successfully",
                "rows": len(df),
                "csv_file": os.path.abspath(file_path),
                "data": df.to_dict(orient="records")
            }

        # First 10 rows as safe JSON
        preview = df.head(10).to_dict(orient="records")

        return {
            "message": f"CNBC news for '{stock}' downloaded successfully",
            "rows": len(df),
            "csv_file": os.path.abspath(file_path),
            "preview": preview
        }

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# =========================
# 4. Download CSV (Optional)
# =========================
@app.get("/download/{file_name}")
def download_file(file_name: str):
    try:
        # Construct the full path to the file
        file_path = os.path.join(os.getcwd(), file_name)
        
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail=f"File {file_name} not found.")
            
        return FileResponse(path=file_path, filename=file_name, media_type="text/csv")
    except HTTPException as http_exc:
        raise http_exc
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# =========================
# 4. Yahoo News (Date Range)
# =========================
@app.get("/yahoo-news")
def get_yahoo_news(
    stock: str = Query(..., description="Stock ticker symbol, e.g., AAPL"),
    start_date: str = Query((datetime.today() - timedelta(days=30)).strftime("%Y-%m-%d"), description="Start date in YYYY-MM-DD"),
    end_date: str = Query(datetime.today().strftime("%Y-%m-%d"), description="End date in YYYY-MM-DD"),
    full_data: bool = Query(False, description="If true, return all data instead of a preview")
):
    try:
        api_key = "d2hd2r1r01qon4ebkv8gd2hd2r1r01qon4ebkv90"  # replace with your actual Finnhub API key
        downloader = Yahoo_Date_Range(args={"token": api_key})

        # Download Yahoo Finance style news
        downloader.download_date_range_stock(
            start_date=start_date,
            end_date=end_date,
            stock=stock
        )

        df = downloader.dataframe

        if df.empty:
            return JSONResponse(
                status_code=404,
                content={"error": f"No Yahoo news found for {stock} between {start_date} and {end_date}"}
            )

        # Save CSV
        file_path = f"yahoo_news_{stock}_{start_date}_{end_date}.csv"
        df.to_csv(file_path, index=False, encoding="utf-8")

        if full_data:
            return {
                "message": f"Yahoo news downloaded successfully for {stock}",
                "rows": len(df),
                "csv_file": os.path.abspath(file_path),
                "data": df.to_dict(orient="records")
            }

        # Show preview (first 10 rows)
        preview = df.head(10).to_dict(orient="records")

        return {
            "message": f"Yahoo news downloaded successfully for {stock}",
            "rows": len(df),
            "csv_file": os.path.abspath(file_path),
            "preview": preview
        }

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# =========================
# 9. Load Dataset Endpoint
# =========================
@app.get("/datasets/load/{dataset_name}")
def get_dataset(
    dataset_name: str,
    stock_symbol: str = Query(None, description="Stock symbol for Stocknet dataset, e.g., AAPL"),
    full_data: bool = Query(False, description="If true, return all data instead of a preview")
):
    print(f"[DEBUG] /datasets/load/{dataset_name} endpoint hit.")
    try:
        if dataset_name.lower() == "stocknet":
            print(f"[DEBUG] Attempting to load Stocknet dataset.")
            
            if not stock_symbol:
                return JSONResponse(content={"error": "Stock symbol is required for Stocknet dataset."}, status_code=400)

            # Define the base path to the stocknet dataset
            base_dataset_path = os.path.join(os.path.dirname(__file__), "..", "FinNLP", "stocknet-dataset", "tweet", "raw")
            target_directory = os.path.join(base_dataset_path, stock_symbol.upper())

            if not os.path.isdir(target_directory):
                print(f"[ERROR] Stock symbol directory not found: {target_directory}")
                return JSONResponse(content={"error": f"Stock symbol directory '{stock_symbol}' not found."}, status_code=404)

            combined_texts = []
            
            # Iterate through date-named subdirectories
            for date_dir in os.listdir(target_directory):
                date_dir_path = os.path.join(target_directory, date_dir)
                if os.path.isdir(date_dir_path):
                    # Iterate through .txt files within each date subdirectory
                    for txt_file in os.listdir(date_dir_path):
                        if txt_file.endswith('.txt'):
                            file_path = os.path.join(date_dir_path, txt_file)
                            with open(file_path, 'r', encoding='utf-8') as f:
                                try:
                                    tweet_json = json.load(f)
                                    if 'text' in tweet_json:
                                        combined_texts.append(tweet_json['text'])
                                    else:
                                        print(f"[WARNING] 'text' field not found in JSON from file: {txt_file}")
                                except json.JSONDecodeError:
                                    print(f"[WARNING] Could not decode JSON from file: {txt_file}")
            
            combined_df = pd.DataFrame({'tweet_text': combined_texts})
            
            if combined_df.empty:
                return JSONResponse(content={"error": f"No data found for stock symbol '{stock_symbol}' after combining text files."}, status_code=404)

            # Clean invalid values (NaN, inf, -inf) so JSON can handle it
            combined_df = combined_df.replace([float("inf"), float("-inf")], None)
            combined_df = combined_df.where(pd.notnull(combined_df), None)

            # Generate a consistent file name for the combined data
            file_path = f"stocknet_{stock_symbol.lower()}_combined.csv"
            combined_df.to_csv(file_path, index=False, encoding="utf-8")

            if full_data:
                return {
                    "message": f"Stocknet dataset for '{stock_symbol}' loaded successfully.",
                    "rows": len(combined_df),
                    "csv_file": os.path.abspath(file_path),
                    "data": combined_df.to_dict(orient="records")
                }

            return {
                "message": f"Stocknet dataset for '{stock_symbol}' loaded successfully.",
                "rows": len(combined_df),
                "csv_file": os.path.abspath(file_path),
                "preview": combined_df.head(10).to_dict(orient="records")
            }
        else:
            print(f"[DEBUG] Dataset '{dataset_name}' not supported for local loading.")
            return JSONResponse(content={"error": f"Dataset '{dataset_name}' not supported for local loading."}, status_code=400)
    except Exception as e:
        print(f"[ERROR] Error loading dataset '{dataset_name}' for stock '{stock_symbol}': {str(e)}")
        return JSONResponse(content={"error": f"Error loading dataset: {str(e)}"}, status_code=500)


from fastapi.responses import FileResponse

# ---------------------------
# Universal CSV Download Route
# ---------------------------
@app.get("/{source_name}/download")
def download_news_csv(source_name: str,
                        stock_symbol: str = Query(None, description="Optional stock symbol or keyword for dynamic filenames"),
                        start_date: str = Query(None, description="Optional start date for dynamic filenames"),
                        end_date: str = Query(None, description="Optional end date for dynamic filenames")):
    """
    Generic route for downloading CSVs of different sources.
    Example: /cctv-news/download or /finnhub-news/download
    """
    try:
        # Default file names
        file_name = ""

        if source_name == "cctv-news":
            if start_date and end_date:
                file_name = f"cctv_news_{start_date}_{end_date}.csv"
            else:
                file_name = f"cctv_news_{(datetime.today() - timedelta(days=7)).strftime('%Y-%m-%d')}_{datetime.today().strftime('%Y-%m-%d')}.csv"
        elif source_name == "finnhub-news":
            if stock_symbol:
                file_name = f"{stock_symbol.lower()}_news.csv"
            else:
                file_name = "general_news.csv"
        elif source_name == "aapl-news":
            _start_date = start_date if start_date else (datetime.today() - timedelta(days=30)).strftime('%Y-%m-%d')
            _end_date = end_date if end_date else datetime.today().strftime('%Y-%m-%d')
            _stock_symbol = stock_symbol if stock_symbol else "aapl"
            file_name = f"{_stock_symbol.lower()}_news_{_start_date}_to_{_end_date}.csv"
        elif source_name == "cnbc-news":
            _stock_symbol = stock_symbol if stock_symbol else "apple"
            file_name = f"cnbc_news_{_stock_symbol}{'_from_' + start_date if start_date else ''}{'_to_' + end_date if end_date else ''}.csv"
        elif source_name == "yahoo-news":
            _start_date = start_date if start_date else (datetime.today() - timedelta(days=30)).strftime('%Y-%m-%d')
            _end_date = end_date if end_date else datetime.today().strftime('%Y-%m-%d')
            _stock_symbol = stock_symbol if stock_symbol else "AAPL"
            file_name = f"yahoo_news_{_stock_symbol.upper()}_{_start_date}_{_end_date}.csv"
        elif source_name == "twitter":
            file_name = "fake_twitter_posts.csv"
        elif source_name == "reddit":
            file_name = "fake_reddit_posts.csv"

        if not file_name or not os.path.exists(file_name):
            return JSONResponse(content={"error": f"File for {source_name} not found"}, status_code=404)

        return FileResponse(path=file_name, filename=os.path.basename(file_name), media_type="text/csv")

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# ----- Schemas -----
class JuchaoRequest(BaseModel):
    start_date: str
    end_date: str
    stock: str
    get_content: bool = True
    save_dir: str = "./ann_pdfs/"
    delate_pdf: bool = False

class SECRequest(BaseModel):
    start_date: str
    end_date: str
    stock: str
    save_dir: str = "./SEC_filings/"

# ----- Routes -----
@app.post("/download_announcements")
async def download_announcements(req: JuchaoRequest):
    """Download Juchao announcements."""
    try:
        os.makedirs(req.save_dir, exist_ok=True)
        ann = Juchao_Announcement()
        ann.download_date_range_stock(
            start_date=req.start_date,
            end_date=req.end_date,
            stock=req.stock,
            get_content=req.get_content,
            save_dir=req.save_dir,
            delate_pdf=req.delate_pdf
        )
        if ann.dataframe is not None and not ann.dataframe.empty:
            return {"status": "success", "data": ann.dataframe.head().to_dict(orient="records")}
        return {"status": "no_data_found"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/download_sec_filings")
async def download_sec_filings(req: SECRequest):
    """Download SEC filings."""
    try:
        os.makedirs(req.save_dir, exist_ok=True)
        sec = SEC_Announcement(save_dir=req.save_dir)
        sec.download_date_range_stock(
            start_date=req.start_date,
            end_date=req.end_date,
            stock=req.stock
        )
        if sec.dataframe is not None and not sec.dataframe.empty:
            return {"status": "success", "data": sec.dataframe.head().to_dict(orient="records")}
        return {"status": "no_data_found"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# =========================
# 5. Social Media - Reddit
# =========================
@app.get("/reddit")
def get_reddit_posts(
    keyword: str = Query("stocks", description="Keyword to search on Reddit"),
    rounds: int = Query(1, description="Number of pages/rounds to scrape"),
    full_data: bool = Query(False, description="If true, return all data instead of a preview")
):
    try:
        file_path = "fake_reddit_posts.csv"
        df = pd.read_csv(file_path)

        if full_data:
            return {
                "message": f"Fake Reddit posts for '{keyword}' loaded successfully",
                "rows": len(df),
                "csv_file": os.path.abspath(file_path),
                "data": df.to_dict(orient="records")
            }

        return {
            "message": f"Fake Reddit posts for '{keyword}' loaded successfully",
            "rows": len(df),
            "csv_file": os.path.abspath(file_path),
            "preview": df.head(10).to_dict(orient="records")
        }
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# =========================
# 6. Social Media - Twitter
# =========================
@app.get("/twitter")
def get_twitter_posts(
    keyword: str = Query("stocks", description="Keyword to search on Twitter"),
    start_date: str = Query((datetime.today() - timedelta(days=7)).strftime("%Y-%m-%d"), description="Start date in YYYY-MM-DD"),
    end_date: str = Query(datetime.today().strftime("%Y-%m-%d"), description="End date in YYYY-MM-DD"),
    full_data: bool = Query(False, description="If true, return all data instead of a preview")
):
    try:
        file_path = "fake_twitter_posts.csv"
        df = pd.read_csv(file_path)

        if full_data:
            return {
                "message": f"Fake Twitter posts for '{keyword}' loaded successfully",
                "rows": len(df),
                "csv_file": os.path.abspath(file_path),
                "data": df.to_dict(orient="records")
            }

        return {
            "message": f"Fake Twitter posts for '{keyword}' loaded successfully",
            "rows": len(df),
            "csv_file": os.path.abspath(file_path),
            "preview": df.head(10).to_dict(orient="records")
        }
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)


# Helper function to get news summary
def get_news_summary_for_stock(stock_symbol: str):
    summaries = []
    # Example: Check for AAPL news CSVs (you might expand this logic)
    # Assuming file names like 'aapl_news_START_END.csv', 'cnbc_news_apple.csv', 'yahoo_news_AAPL_START_END.csv'

    # Search for AAPL specific news
    aapl_news_pattern = f"aapl_news_{ (datetime.today() - timedelta(days=30)).strftime('%Y-%m-%d') }_to_{ datetime.today().strftime('%Y-%m-%d') }.csv"
    if os.path.exists(aapl_news_pattern):
        df = pd.read_csv(aapl_news_pattern)
        if 'headline' in df.columns:
            summaries.extend(df['headline'].head(3).tolist())

    # Search for CNBC news related to the stock
    cnbc_news_pattern = f"cnbc_news_{stock_symbol.lower()}.csv"
    if os.path.exists(cnbc_news_pattern):
        df = pd.read_csv(cnbc_news_pattern)
        if 'title' in df.columns:
            summaries.extend(df['title'].head(3).tolist())

    # Search for Yahoo news related to the stock
    yahoo_news_pattern = f"yahoo_news_{stock_symbol.upper()}_{ (datetime.today() - timedelta(days=30)).strftime('%Y-%m-%d') }_{ datetime.today().strftime('%Y-%m-%d') }.csv"
    if os.path.exists(yahoo_news_pattern):
        df = pd.read_csv(yahoo_news_pattern)
        if 'title' in df.columns:
            summaries.extend(df['title'].head(3).tolist())

    if not summaries:
        return "No recent news found for this stock."
    return ". ".join(summaries)


# =========================
# 7. News Summary Endpoint (for Portfolio Suggestions)
# =========================
@app.get("/news-summary/{stock_symbol}")
def get_stock_news_summary(stock_symbol: str):
    try:
        summary = get_news_summary_for_stock(stock_symbol)
        return {"stock_symbol": stock_symbol, "summary": summary}
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# =========================
# 8. Data Processing Endpoint
# =========================
from finnlp.data_engineering.data_cleaning import junk_eliminate, duplication_eliminate

@app.post("/process-scraped-data")
def process_scraped_data(
    file_name: str = Query(..., description="Name of the CSV file to process")
):
    print(f"[DEBUG] /process-scraped-data endpoint hit with file_name: {file_name}")
    try:
        if not os.path.exists(file_name):
            print(f"[ERROR] File not found: {file_name}")
            return JSONResponse(content={"error": f"File {file_name} not found"}, status_code=404)

        df = pd.read_csv(file_name)
        print(f"[DEBUG] Successfully read {len(df)} rows from {file_name}")

        # Create a unified 'text' column for cleaning functions
        if 'title' in df.columns:
            df['text'] = df['title']
            print("[DEBUG] Using 'title' column for text.")
        elif 'headline' in df.columns:
            df['text'] = df['headline']
            print("[DEBUG] Using 'headline' column for text.")
        elif 'description' in df.columns:
            df['text'] = df['description']
            print("[DEBUG] Using 'description' column for text.")
        else:
            # If no common text column, try to concatenate relevant columns or skip
            df['text'] = df.apply(lambda row: ' '.join(row.dropna().astype(str)), axis=1)
            print("Warning: No common 'title', 'headline', or 'description' column found. Concatenating all columns for 'text'.")

        # Ensure 'text' column is string type and handle NaNs
        df['text'] = df['text'].astype(str).fillna('')
        print("[DEBUG] 'text' column unified and NaNs handled.")

        # Apply data cleaning steps
        # 1. Eliminate junk
        cleaned_df, _ = junk_eliminate(df.copy(), re_expression=r'[&#<>{}\[\]\\]', threshold=0.01, min_len=10)
        cleaned_df = cleaned_df.reset_index(drop=True) # Reset index after junk elimination
        print(f"[DEBUG] Junk elimination complete. {len(cleaned_df)} rows remaining.")

        # 2. Eliminate duplicates
        # The duplication_eliminate returns unique_documents which are indices, so we need to re-index
        unique_indices, _ = duplication_eliminate(cleaned_df.copy())
        processed_df = cleaned_df.loc[list(map(int, unique_indices))]
        print(f"[DEBUG] Duplication elimination complete. {len(processed_df)} rows remaining.")

        # Apply cleaning for NaN, inf, -inf to ALL columns before returning for JSON compatibility
        # This is done *again* here to ensure the final output is clean, especially for columns
        # that might not have been part of the initial 'text' column processing.
        processed_df = processed_df.replace([float("inf"), float("-inf")], None)
        processed_df = processed_df.where(pd.notnull(processed_df), None)

        # Generate a new file name for the processed data
        base_name, ext = os.path.splitext(file_name)
        processed_file_name = f"{base_name}_processed{ext}"
        processed_df.to_csv(processed_file_name, index=False, encoding="utf-8")
        print(f"[DEBUG] Processed data saved to: {processed_file_name}")

        return {
            "message": f"Data from {file_name} processed successfully.",
            "original_rows": len(df),
            "processed_rows": len(processed_df),
            "processed_file": os.path.abspath(processed_file_name),
            "preview": processed_df.replace([float("inf"), float("-inf")], None).where(pd.notnull(processed_df), None).head(10).to_dict(orient="records")
        }

    except Exception as e:
        print(f"[ERROR] Exception in /process-scraped-data: {e}")
        return JSONResponse(content={"error": f"Error processing data: {str(e)}"}, status_code=500)