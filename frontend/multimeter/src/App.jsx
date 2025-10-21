import { useState, useEffect } from "react";
import io from "socket.io-client";
import "./App.css";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  plugins,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const API_URL = "http://localhost:4000";
const MaxDataPoints = 20;

function App() {
  const [connectionStatus, setConnectionStatus] = useState("Connecting...");
  const [currentVoltage, setCurrentVoltage] = useState(0.0);
  const [chartData, setChartData] = useState({
    labels: [], //x ekseni
    datasets: [
      {
        label: "Voltage",
        data: [], //y ekseni
        fill: false,
        borderColor: "rgb(75, 192, 192)",
        backgroundColor: "rgba(75, 192, 192, 0.5)",
      },
    ],
  });

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Voltage Chart",
      },
    },
    scales: {
      y: {
        min: 0,
        max: 6,
      },
    },
  };

  useEffect(() => {
    //Socket.io bağlantısını aç
    const socket = io(API_URL);

    socket.on("connect", () => {
      setConnectionStatus("Connected");
    });

    socket.on("disconnect", () => {
      setConnectionStatus("Disconnected");
    });

    socket.on("voltage-update", (data) => {
      console.log("Received voltage data:", data);
      setCurrentVoltage(data.value);
      setChartData((prevData) => {
        const newLabel = new Date().toLocaleTimeString();
        const newValue = data.value;

        // Önceki etiketleri ve verileri kopyalayıp yenilerini ekle
        let newLabels = [...prevData.labels, newLabel];
        let newDataPoints = [...prevData.datasets[0].data, newValue];

        // Maksimum veri noktası sayısını aştıysak en eski veriyi sil
        if (newLabels.length > MaxDataPoints) {
          newLabels.shift();
          newDataPoints.shift();
        }

        return {
          ...prevData,
          labels: newLabels,
          datasets: [{ ...prevData.datasets[0], data: newDataPoints }],
        };
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div
      style={{
        padding: "50px",
        fontFamily: "Arial",
        maxWidth: "800px",
        margin: "auto",
      }}
    >
      <h1>ESP32 Anlık Multimetre Takibi</h1>
      <div
        style={{
          fontSize: "72px",
          fontWeight: "bold",
          textAlign: "center",
          margin: "20,0px",
          color: "#333",
        }}
      >
        {currentVoltage.toFixed(2)} V
      </div>

      <div style={{ width: "100%", height: "400px" }}>
        <Line options={chartOptions} data={chartData} />
      </div>

      <p
        style={{
          fontSize: "14px",
          color: "#888",
          textAlign: "center",
          marginTop: "20px",
        }}
      >
        Bağlantı Durumu: {connectionStatus}
      </p>
    </div>
  );
}

export default App;
