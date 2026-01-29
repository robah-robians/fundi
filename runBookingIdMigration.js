const addBookingIdToMessages = require('./migrations/addBookingIdToMessages');

console.log('Running migration: Add booking_id to messages table...');
addBookingIdToMessages();