const User = require('./User');
const Document = require('./Document');

// العلاقات بين الجداول
User.hasMany(Document, { foreignKey: 'userId', as: 'documents' });
Document.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = { User, Document };