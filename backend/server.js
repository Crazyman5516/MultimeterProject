const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const port = 4000;
const app = express();

//Express ve socket.io conf
const httpServer = http.createServer(app);

const corsOptions = {
  origin: "http://localhost:5173",
  methods: ["GET", "POST"],
};

const io = new Server(httpServer, {
  cors: corsOptions,
});

//Express middleware
app.use(cors(corsOptions));
app.use(express.json());

let latestVoltage = {
  value: 0.0,
  timestamp: new Date(),
};

//Socket.io bağlantısı

//React bağlandığında bu kısım devreye girer
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);
  //Bağlandığı anda veri gönderimi başlar
  socket.emit("voltage-update", latestVoltage);

  //Bağlantı kesildiğinde
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

//Simulatorden gelen veriyi yakalama
app.post("/api/voltaj", (req, res) => {
  const { value } = req.body;

  if (value === undefined) {
    return res.status(400).json({ error: "Invalid request" });
  }

  latestVoltage = {
    value: parseFloat(value),
    timestamp: new Date(),
  };

  console.log(`Yeni Voltaj: ${latestVoltage.value}`);

  //React için api
  io.emit("voltage-update", latestVoltage);

  res.status(200).json({ message: "Voltaj alındı ve React'a gönderildi" });
});

httpServer.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
