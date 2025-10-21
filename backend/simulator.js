const axios = require("axios");

const serverUrl = "http://localhost:4000/api/voltaj";

const getFakeVoltage = () => {
  return (Math.random() * 5.0).toFixed(2);
};

const sendData = async () => {
  const voltage = getFakeVoltage();
  try {
    const payload = {
      value: voltage,
    };

    const response = await axios.post(serverUrl, payload);

    console.log(
      `Voltage sent: ${voltage} Server Answer: ${response.data.message}`
    );
  } catch (err) {
    console.error(err.message);
  }
};

console.log("Simülasyon Başlatıldı");

setInterval(sendData, 1000);
