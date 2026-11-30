import { trainCollection, type Train } from "./train.model.ts";

const loadAllTrains = async(): Promise<Train[]> => {
    const cursor = trainCollection.find()
    return  cursor.toArray();

}

export default {
    loadAllTrains
}



// const fakeTrains : Train[] = [
    
//   {
//     "_id": "train_001",
//     "name": "Sonar Bangla Express",
//     "number": "787",
//     "origin": "Dhaka",
//     "destination": "Chattogram",
//     "departureTime": "07:00",
//     "arrivalTime": "12:00",
//     "timezone": "Asia/Dhaka",
//     "fare": {
//       "amountMinor": 120000,
//       "currency": "BDT"
//     },
//     "capacity": 100,
//     "confirmedCount": 45,
//     "createdAt": "2026-11-29T08:00:00.000Z",
//     "updatedAt": "2026-11-29T08:00:00.000Z"
//   },
//   {
//     "_id": "train_002",
//     "name": "Subarna Express",
//     "number": "701",
//     "origin": "Dhaka",
//     "destination": "Chattogram",
//     "departureTime": "15:00",
//     "arrivalTime": "20:10",
//     "timezone": "Asia/Dhaka",
//     "fare": {
//       "amountMinor": 110000,
//       "currency": "BDT"
//     },
//     "capacity": 100,
//     "confirmedCount": 68,
//     "createdAt": "2026-11-29T08:00:00.000Z",
//     "updatedAt": "2026-11-29T08:00:00.000Z"
//   },
//   {
//     "_id": "train_003",
//     "name": "Parabat Express",
//     "number": "709",
//     "origin": "Dhaka",
//     "destination": "Sylhet",
//     "departureTime": "06:30",
//     "arrivalTime": "13:00",
//     "timezone": "Asia/Dhaka",
//     "fare": {
//       "amountMinor": 95000,
//       "currency": "BDT"
//     },
//     "capacity": 100,
//     "confirmedCount": 32,
//     "createdAt": "2026-11-29T08:00:00.000Z",
//     "updatedAt": "2026-11-29T08:00:00.000Z"
//   }
// ]
