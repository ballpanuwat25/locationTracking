import { useEffect, useState } from "react";
import Loader from "@/components/Loader";

export default function Home() {
  const [ip, setIp] = useState(null);
  const [geoSent, setGeoSent] = useState(false); // ป้องกันส่งซ้ำ

  async function notifyTelegram({ ip, lat, lon, accuracy, isOnlyIp = false }) {
    const text = isOnlyIp
      ? `<b>Visitor Location</b>\nIP: <code>${ip}</code>`
      : `<b>Visitor Location</b>\nIP: <code>${ip}</code>\nLat: ${lat}\nLon: ${lon}\nAccuracy: ${accuracy}m\nTime: ${new Date().toLocaleString()}`;

    await fetch("/api/send-telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, lat, lon }),
    });
  }

  // ดึง IP จาก api.ipify.org
  useEffect(() => {
    fetch("https://api.ipify.org?format=json")
      .then((res) => res.json())
      .then(async (data) => {
        setIp(data.ip);

        // ส่ง IP ไปก่อนรอบแรก
        await notifyTelegram({ ip: data.ip, isOnlyIp: true });
      })
      .catch((err) => {
        console.error("fetch ip error", err);
      });
  }, []);

  // ส่งพิกัดเมื่อได้ IP แล้ว
  useEffect(() => {
    if (!ip || geoSent) return; // รอจนมี IP แล้ว และยังไม่ได้ส่งพิกัด

    if (!("geolocation" in navigator)) {
      console.log("เบราว์เซอร์นี้ไม่รองรับ Geolocation API");
      return;
    }

    const options = { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 };

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;

        await notifyTelegram({ ip, lat: latitude, lon: longitude, accuracy });
        setGeoSent(true); // กันไม่ให้ส่งซ้ำ
      },
      (err) => {
        console.error("geolocation error", err);
      },
      options
    );
  }, [ip, geoSent]);

  return <Loader/>;
}
