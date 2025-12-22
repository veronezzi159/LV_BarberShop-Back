import { Schema, model, models } from 'mongoose';

const user = new Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    roles: { type: Array, default: 'customer' },
    active: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

export const User = models.User || model('User', user, 'User');