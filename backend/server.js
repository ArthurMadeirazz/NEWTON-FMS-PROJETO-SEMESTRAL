require('dotenv').config();
const app = require('./src/app');
const connectDatabase = require('./src/config/database');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`\n🔧 Retífica Motores API`);
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📚 Swagger: http://localhost:${PORT}/swagger`);
      console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}\n`);
    });
  } catch (error) {
    console.error('❌ Falha ao iniciar servidor:', error.message);
    process.exit(1);
  }
};

startServer();
