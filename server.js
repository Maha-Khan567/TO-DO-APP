require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const app = express();

app.use(cors());
app.use(express.json());

const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));
const uri = process.env.MONGO_URI;
mongoose.connect(uri)
.then(() => {
    console.log('MongoDB Connected');
})
.catch((err) => {
    console.log(err);
});

// SCHEMA 
const TodoSchema = new mongoose.Schema({
    text: { type: String, required: true },
    completed: { type: Boolean, default: false },
  
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    }
});
const Todo = mongoose.model('Todo', TodoSchema);

//ROUTES

// GET all todos
app.get('/todos', async (req, res) => {
   try{ const { userId } = req.query; 
        if (!userId) {
            return res.status(400).json({ error: "User ID is required to fetch tasks." });
        }
    const todos = await Todo.find({ userId: userId });
    res.json(todos);}
    catch(err){
        res.status(500).json({error:err.message});
    }
    
});

// ADD todo
app.post('/todos', async (req, res) => {
    try {
        const todo = new Todo({
            text: req.body.text,
            completed: false,
            userId: req.body.userId
        });

        await todo.save();
        res.json(todo);
        console.log("Body:",req.body);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE todo (checkbox)
app.put('/todos/:id', async (req, res) => {
    try {
        const todo = await Todo.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(todo);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE todo
app.delete('/todos/:id', async (req, res) => {
    try {
        await Todo.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted successfully" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
//login / singup
// SCHEMA 
const signupSchema = new mongoose.Schema({
    name:{type: String,required:true},
    email: {type:String,required:true,unique:true},
  password:{type:String,required:true}
});
const user = mongoose.model('User', signupSchema);
//login
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

       
        const foundUser = await user.findOne({ email: email });
        if (!foundUser) {
            return res.status(400).json({ error: "User not found! Please sign up first." });
        }

      
        const isMatch = await bcrypt.compare(password, foundUser.password);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid credentials! Wrong password." });
        }

    
        res.json({ message: "Login successful!", user: { id: foundUser._id, name: foundUser.name, email: foundUser.email } });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
//signup

app.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new user({
            name: name,
            email: email,
            password: hashedPassword 
        });
        await newUser.save();
          res.status(201).json({ message: "User registered successfully!" });
    }   catch (err) {
        res.status(500).json({ error: err.message });
    }
});


