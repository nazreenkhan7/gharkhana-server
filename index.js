const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dns = require('dns');
require('dotenv').config();

dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.get('/', (req, res) => res.send('GharKaKhana server is running!'));

app.use('/api/auth',    require('./routes/auth'));
app.use('/api/meals',   require('./routes/meals'));
app.use('/api/orders',  require('./routes/orders'));
app.use('/api/admin',   require('./routes/admin'));
app.use('/api/chat',    require('./routes/chat'));
app.use('/api/coupons', require('./routes/coupons'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(5000, () => console.log('Server running on port 5000'));
  })
  .catch((err) => console.log(err));