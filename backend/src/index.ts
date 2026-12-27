import app from "./app";

const PORT = Number(process.env.PORT ?? 3000);

const HOST = process.env.HOST ??
    (process.env.NODE_ENV === "production"
        ? "127.0.0.1"
        : "0.0.0.0");

app.listen(PORT, HOST, () => {
    console.log(`Server running on port ${PORT}`);
});

app.listen(3000, "0.0.0.0", () => {
    console.log("Server is Running on port 3000")
});