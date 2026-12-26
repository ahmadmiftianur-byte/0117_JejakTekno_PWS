const { Op } = require('sequelize');
const { Device, ServiceTicket, Warranty } = require('../models');

const ticketStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];

async function summary(req, res, next) {
  const today = new Date().toISOString().slice(0, 10);
  const ownedDevice = () => ({ model: Device, as: 'device', required: true, attributes: [], where: { user_id: req.user.id } });

  try {
    const [devices, activeWarranties, expiredWarranties, ...ticketCounts] = await Promise.all([
      Device.count({ where: { user_id: req.user.id } }),
      Warranty.count({ where: { end_date: { [Op.gte]: today } }, include: [ownedDevice()] }),
      Warranty.count({ where: { end_date: { [Op.lt]: today } }, include: [ownedDevice()] }),
      ...ticketStatuses.map((status) => ServiceTicket.count({ where: { status }, include: [ownedDevice()] }))
    ]);

    const tickets = Object.fromEntries(ticketStatuses.map((status, index) => [status, ticketCounts[index]]));
    return res.json({
      data: {
        devices,
        warranties: { active: activeWarranties, expired: expiredWarranties },
        tickets
      }
    });
  } catch (error) { return next(error); }
}

module.exports = { summary };
