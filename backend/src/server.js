const app = require('./app');

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`CampusFlow API disponible en http://localhost:${PORT}/api`);
});
