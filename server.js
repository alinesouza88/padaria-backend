require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// 1. Conexão com o MongoDB (Corrigida e Unificada)
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('🔥 MongoDB conectado com sucesso!');
    // Esse trecho testa se a comunicação está 100% ativa
    const admin = mongoose.connection.db.admin();
    const info = await admin.listDatabases();
    console.log('✅ Conexão está estável e pronta para uso!');
  })
  .catch(err => console.error('❌ Erro ao conectar MongoDB:', err.message));

// 2. Definição do Schema e Model
const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Product = mongoose.model('Product', ProductSchema);

// 3. Rotas CRUD

// Criar Produto (POST)
app.post('/api/products', async (req, res) => {
  try {
    const product = new Product(req.body);
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    res.status(400).json({ error: 'Erro ao cadastrar produto', detalhes: err.message });
  }
});

// Listar Todos os Produtos (GET)
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
});

// Buscar Produto por ID (GET)
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Produto não encontrado' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar o produto' });
  }
});

// Atualizar Produto (PUT)
app.put('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: 'Erro ao atualizar produto' });
  }
});

// Deletar Produto (DELETE)
app.delete('/api/products/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Produto deletado com sucesso' });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao deletar produto' });
  }
});

// 4. Inicialização do Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});