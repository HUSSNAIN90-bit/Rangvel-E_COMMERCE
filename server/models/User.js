import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 50,
        trim: true,
    },
    nickName: {
        type: String,
        required: false,
        minlength: 2,
        maxlength: 50,
        trim: true,
    },address: {
        type: String,
        required: false,
        minlength: 5,
        maxlength: 200,
        trim: true,
    },city: {
        type: String,
        required: false,
        minlength: 2,
        trim: true,
    },
    postalCode: {
        type: String,
        required: false,
        minlength: 5,
        maxlength: 10,
        trim: true,
    },
    mobileNumber: {
        type: Number,
        required: false,
        trim: true,
        minlength: 10,
        maxlength: 15,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        minlength: 5,
        maxlength: 100,
    },
    password: {
        type: String,
        required: function() {
          // Only require password if not using Google OAuth
          return !this.googleId;
        }
      },
    isVerified: { type: Boolean, default: false },
    verificationToken: { type: String },
    verificationTokenExpires: { type: Date },
    googleId: { type: String },
    avatar: { type: String },
    carts: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Cart',
        },
    ],
    orders: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order',
        },
    ],
}, {
    timestamps: true,
});

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});


userSchema.methods.comparePassword = async function (candidatePassword) {
    // Check if user has a password (Google OAuth users might not have one)
    if (!this.password) {
        return false;
    }
    
    // Check if candidate password is provided
    if (!candidatePassword || typeof candidatePassword !== 'string') {
        return false;
    }
    
    return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;