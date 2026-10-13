import express from 'express';

const app = express();

app.get('/', (req, res) => {
    res.send("Hello Express")
});

app.listen(3001, () => {
    console.log("Server is Running on port 3000")
});