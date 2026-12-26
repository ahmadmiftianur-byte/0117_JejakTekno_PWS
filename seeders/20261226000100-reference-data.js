module.exports = {
  async up(q) {
    const now = new Date();
    await q.bulkInsert('categories', ['Laptop', 'Smartphone', 'Tablet', 'Desktop PC', 'Monitor'].map(name => ({ name, created_at: now, updated_at: now })));
    await q.bulkInsert('service_centers', [
      { name: 'Contoh Servis Komputer A', address: 'Alamat contoh A', phone: null },
      { name: 'Contoh Servis Elektronik B', address: 'Alamat contoh B', phone: null }
    ].map(row => ({ ...row, created_at: now, updated_at: now })));
  },
  async down(q) {
    await q.bulkDelete('service_centers', { name: ['Contoh Servis Komputer A', 'Contoh Servis Elektronik B'] });
    await q.bulkDelete('categories', { name: ['Laptop', 'Smartphone', 'Tablet', 'Desktop PC', 'Monitor'] });
  }
};
