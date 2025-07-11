import express from "express";
import dotenv from "dotenv";
import axios from "axios";
import { createClient } from "@supabase/supabase-js";
import cors from "cors";

dotenv.config();

const app = express();
const port = process.env.PORT;
app.use(express.json());
app.use(cors({
    origin: "*",   // or `*` to allow all origins in dev
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-API-Key"]
}));
// Initialize Supabase with service‐role key for full insert rights
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);


app.post("/data", async (req, res) => {
    try {
        const {
            date,
            fajr, dhuhr, asr, maghrib, isha, jumma,
            fajr_Iqamah, dhuhr_Iqamah, asr_Iqamah, maghrib_Iqamah, isha_Iqamah
        } = req.body;

        if (!date) {
            return res.status(400).json({ error: "date is required" });
        }

        // Upsert one day's times
        const { error } = await supabase
            .from("prayer_times")
            .upsert({
                date,
                fajr, dhuhr, asr, maghrib, isha,
                fajr_Iqamah: fajr_Iqamah,
                dhuhr_Iqamah: dhuhr_Iqamah,
                asr_Iqamah: asr_Iqamah,
                maghrib_Iqamah: maghrib_Iqamah,
                isha_Iqamah: isha_Iqamah,
                jumma,
            }, { onConflict: ["date"] });

        if (error) throw error;

        return res.json({
            message: "Imported prayer times successfully",
            date,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: err.message });
    }
});


app.get("/data", async (req, res) => {
    try {
      // 1. Compute “today” in YYYY-MM-DD
      const today = new Date().toISOString().slice(0, 10);
  
      // 2. Fetch exactly the columns you need, and alias the typo’d one
      const { data: raw, error } = await supabase
        .from("prayer_times")
        .select("*")
        .eq("date", today)
        .single();
  
      if (error) throw error;
  
      // 3. Send back the structured object
      return res.json(raw);
  
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: err.message });
    }
  });


app.listen(port, () => {
    console.log(`Admin server running on http://localhost:${port}`);
});
