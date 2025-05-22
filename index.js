const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId, ServerApiVersion } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors()); 
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.jogbo5m.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    
    

    const db = client.db('gardeningDB');
    const userCollection = db.collection('gardeners');
    const tipCollection = db.collection('tips');

    app.get('/users', async (req, res) => {
      const result = await userCollection.find().toArray();
      res.send(result);
    });

    app.get('/active-users', async (req, res) => {
      const result = await userCollection.find({ status: 'active' }).limit(6).toArray();
      res.send(result);
    });

 

    
    app.post('/tips', async (req, res) => {
      const tip = req.body;
      const result = await tipCollection.insertOne(tip);
      res.send(result);
    });

    app.get('/trandingTips', async (req, res) => {
      
        const result = await tipCollection
          .find()
          .sort({ likes: -1 }) 
          .limit(6) 
          .toArray();
    
        res.send(result);
      
    });
    

    app.patch('/tips/like/:id', async (req, res) => {
      const id = req.params.id;
      const query={_id: new ObjectId(id)}
      const update = { $inc: { likes: 1 } };
      const result = await tipCollection.updateOne(query,update);
      res.send(result);
    });
    

  
app.get('/tips/:id', async (req, res) => {
  const id = req.params.id;
 
    const query = { _id: new ObjectId(id) };
    const tip = await tipCollection.findOne(query);
     res.send(tip);
  } 
);


    // Get all tips
    app.get('/tips', async (req, res) => {
      const result = await tipCollection.find().toArray();
      res.send(result);
    });

    // ✅ Get tips by user email (case-insensitive match)
    app.get('/tips/user/:email', async (req, res) => {
      const email = req.params.email;
      const result = await tipCollection.find({
        email: { $regex: `^${email}$`, $options: 'i' } // Case-insensitive match
      }).toArray();
      res.send(result);
    });
    app.delete('/tips/:id',async(req,res)=>{
      const id=req.params.id;
      const query= {_id: new ObjectId(id)};
      const result=await tipCollection.deleteOne(query);
      res.send(result);
     

    })

    app.put('/tips/:id',async(req,res)=>{
      const id=req.params.id;
      const updateTip=req.body;
      const filter= {_id: new ObjectId(id)};
      const options = { upsert: true };

      const updateDoc={$set:updateTip}
      const result=await tipCollection.updateOne(filter,updateDoc,options);
      res.send(result);
      

    })

    // ========== ROOT ==========
    app.get('/', (req, res) => {
      res.send('🌱 Gardening API is running!');
    });

    process.on('SIGINT', async () => {
    
      console.log(' MongoDB connection closed');
      process.exit(0);
    });

  } catch (error) {
    console.error(' Failed to connect to MongoDB:', error);
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`🚀 Server is running on port ${port}`);
});
