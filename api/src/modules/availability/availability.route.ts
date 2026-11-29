import express, { type Request, type Response } from 'express';

 export const availabilityRouter = express.Router();

availabilityRouter.get('/', (req: Request, res: Response) => {
  res.send('Server is available and coming by rail road');
});

availabilityRouter.get('/events', (req, res) =>{
    res.send({message: 'tom tom'})
})

// mount the router on an app
// app.use('/calendar', router);