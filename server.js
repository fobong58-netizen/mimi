const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(express.static("public"));
const server = http.createServer(app);
const io = new Server(server);

// Demo order. In your real project, load orders from your database
// and give each one long random keys.
const orders = {
  "1001": { customerKey: "cust-demo", courierKey: "rider-demo",
            state: { customer: null, courier: null, stage: 1 } }
};

const validPoint = p => p && Number.isFinite(p.lat) && Number.isFinite(p.lng) &&
  Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;

io.on("connection", socket => {
  let order, role, room;

  socket.on("join", ({ id, key } = {}) => {
    order = Object.hasOwn(orders, id) ? orders[id] : null;
    role = order && key === order.customerKey ? "customer"
         : order && key === order.courierKey ? "courier" : null;
    if (!role) return socket.emit("denied");
    room = "order:" + id;
    socket.join(room);
    socket.emit("state", order.state);
  });

  socket.on("location", p => {
    if (!role || !validPoint(p)) return;
    order.state[role] = { lat: p.lat, lng: p.lng };
    io.to(room).emit("state", order.state);
  });

  socket.on("stage", n => {
    if (role !== "courier" || ![1, 2, 3, 4].includes(n)) return;
    order.state.stage = n;
    io.to(room).emit("state", order.state);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));