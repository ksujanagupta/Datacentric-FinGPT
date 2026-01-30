import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:8000";

interface NewsRecord {
  [key: string]: any;
}

const csvToJson = (csv: string): NewsRecord[] => {
  const lines = csv.split('\n');
  if (lines.length === 0) return [];

  const headers = lines[0].split(',');
  const result: NewsRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '') continue;
    const obj: NewsRecord = {};
    const currentLine = lines[i].split(',');

    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = currentLine[j];
    }
    result.push(obj);
  }
  return result;
};

const DataDetails: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const source = params.get("source") || "";
  const stockSymbol = params.get("stock_symbol") || "";
  const startDate = params.get("start_date") || "";
  const endDate = params.get("end_date") || "";
  const processedFile = params.get("processed_file") || "";

  const [data, setData] = useState<NewsRecord[]>([]);
  const [meta, setMeta] = useState<{ message?: string; rows?: number }>({});
  const [error, setError] = useState<string | null>(null);
  const [displaySource, setDisplaySource] = useState(source);
  // const [showFull, setShowFull] = useState(false);

  // Map frontend names → backend routes
  const sourceMap: Record<string, string> = {
    "CCTV News": "cctv-news",
    "Finnhub News": "finnhub-news",
    "AAPL News": "aapl-news",
    "CNBC News": "cnbc-news",
    "Yahoo News": "yahoo-news",
  };

  const backendSource =
    sourceMap[source] || source.toLowerCase().replace(/\s+/g, "-");

  useEffect(() => {
    const fetchData = async () => {
      try {
        let url = "";

        if (processedFile) {
          url = `${API_BASE_URL}/download/${processedFile}`;
          setDisplaySource(`Processed Data: ${processedFile.replace(".csv", "")}`);
        } else {
          url = `${API_BASE_URL}/${backendSource}?full_data=true`;
          setDisplaySource(source);
          if (stockSymbol) {
            url += `&stock=${stockSymbol}`;
          }
          if (startDate) {
            url += `&start_date=${startDate}`;
          }
          if (endDate) {
            url += `&end_date=${endDate}`;
          }
        }
        console.log("Fetching from:", url);
        const res = await fetch(url);
        if (!res.ok) {
          console.error("Fetch response not OK:", res.status, res.statusText);
          throw new Error(`Failed to fetch data: ${res.status} ${res.statusText}`);
        }

        // Handle CSV response for processed files
        if (processedFile) {
          const csvText = await res.text();
          console.log("Fetched CSV text:", csvText.substring(0, 200) + "..."); // Log first 200 chars
          const parsedData = csvToJson(csvText);
          console.log("Parsed CSV data:", parsedData);
          setData(parsedData);
          setMeta({ message: "Processed data loaded.", rows: parsedData.length });
          setError(null);
        } else {
          const json = await res.json();
          console.log("Fetched JSON data:", json);
          if (json.error) {
            setError(json.error);
            setData([]);
          } else {
            setData(json.data || json.preview || []); // Use 'data' if available, fallback to 'preview'
            setMeta({ message: json.message, rows: json.rows });
            setError(null);
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to fetch data.");
      }
    };

    fetchData();
  }, [source, stockSymbol, startDate, endDate, processedFile]);

  // ✅ Download CSV handler
  const handleDownload = () => {
    let downloadUrl = "";
    if (processedFile) {
      downloadUrl = `${API_BASE_URL}/download/${processedFile}`;
    } else {
      downloadUrl = `${API_BASE_URL}/${backendSource}/download`;
      const queryParams = [];

      if (stockSymbol) {
        queryParams.push(`stock_symbol=${stockSymbol}`);
      }
      if (startDate) {
        queryParams.push(`start_date=${startDate}`);
      }
      if (endDate) {
        queryParams.push(`end_date=${endDate}`);
      }

      if (queryParams.length > 0) {
        downloadUrl += `?${queryParams.join("&")}`;
      }
    }
    window.open(downloadUrl, "_blank"); // open CSV in new tab or trigger download
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] p-8">
      <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-2xl p-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
        >
          ← Back
        </button>

        <h1 className="text-2xl font-bold text-[#009688] mb-2">
          {displaySource} - Data
        </h1>

        <p className="text-gray-500 mb-4">
          {meta.rows ? `${meta.rows} records found` : "0 records"}
        </p>

        {error ? (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            ⚠️ {error}
          </div>
        ) : data.length === 0 ? (
          <div className="text-gray-600 text-center py-10">
            ⏳ Loading or no data available...
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse border border-gray-300 rounded-lg">
                <thead>
                  <tr className="bg-[#009688] text-white">
                    {Object.keys(data[0]).map((key) => (
                      <th
                        key={key}
                        className="px-4 py-2 border border-gray-300 text-left"
                      >
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, i) => (
                    <tr
                      key={i}
                      className="hover:bg-gray-50 transition border-b border-gray-200"
                    >
                      {Object.values(row).map((value, j) => (
                        <td key={j} className="px-4 py-2 text-sm text-gray-700">
                          {String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Toggle and download buttons */}
            <div className="flex justify-between mt-6">
              <button
                onClick={handleDownload}
                className="px-4 py-2 bg-[#009688] text-white rounded-lg hover:bg-[#e68900] transition"
              >
                Download CSV
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DataDetails;
