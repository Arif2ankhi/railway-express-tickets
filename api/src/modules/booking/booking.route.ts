import { Router } from "express";
import { requireAuth, requireRole } from "../identity/auth.middleware.ts";
import bookingController from "./booking.controller.ts";
import { bookingCollection } from "./booking.model.ts";

export const bookingRouter = Router();

bookingRouter.post(
  "/",
  requireAuth,
  requireRole("passenger"),
  bookingController.createBooking
);

bookingRouter.get(
  "/",
  requireAuth,
  requireRole("operator", "admin"),
  bookingController.getBookingsByTrain
);

// Must stay above "/:bookingId" so "mine" is not treated as an id.
bookingRouter.get(
  "/mine",
  requireAuth,
  requireRole("passenger"),
  bookingController.getMyBookings
);

// Staff-wide list (operators are scoped to their own trains). Must stay above "/:bookingId".
bookingRouter.get(
  "/all",
  requireAuth,
  requireRole("operator", "admin"),
  bookingController.getAllBookings
);

// bookingRouter.get("/agg", requireRole('admin'), async (req, res) => {
//   // const pipeline = [

//   //   {
//   //     $sort: {
//   //       createdAt: -1
//   //     }
//   //   },
//   //   {
//   //     $project: {
//   //       _id: 0,
//   //       status: 1,
//   //       quantity: 1,
//   //       createdAt: 1
//   //     }
//   //   },

//   //   {
//   //     $skip: 5
//   //   },
//   //   {
//   //     $limit: 4
//   //   }

//   // ]

//   // const pipeline = [
//   //   {
//   //     $group: {
//   //       _id: '$status',
//   //       totalBookings: {
//   //         $sum: 1
//   //       },
//   //       totalPassangers: {
//   //         $sum: '$quantity'
//   //       }

//   //     }
//   //   }

//   // ]

//   const pipeline = [
//     {
//       $addFields: {
//         userObjectId: {
//           $toObjectId: "$userId"
//         }
//       }
//     },
//     {
//       $lookup: {
//         from: "user",
//         localField: "userObjectId",
//         foreignField: "_id",
//         as: "user"
//       }
//     },
//     {
//       $unwind: "$user"
//     },
//     {
//       $lookup: {
//         from: "trains",
//         localField: "trainId",
//         // localField: "trainObjectId",
//         foreignField: "_id",
//         as: "train"

//       }

//     },
//     {
//       $unwind: "$train"
//     },

//     {
//       $project: {
//         _id: 1,
//         userId: 1,
//         userName: "$user.name",
//         trainId: 1,
//         providerTransactionId: 1,
//         status: 1,
//         quantity: 1,
//         tickets: 1,
//         totalPaid: 1,
//         bookingReference: 1,
//         paymentSucceededAt: 1,
//         confirmedAt: 1,
//         refundNotice: 1,
//         createdAt: 1,
//         updatedAt: 1,
//         trainName: "$train.name"
//       }
//     }
//   ];

//   const result = await bookingCollection.aggregate(pipeline).toArray();
//   // const result = await bookingCollection.find({status: 'CONFIRMED'}).toArray();
//   // const result = await bookingCollection.find({quantity: 2}).toArray();
//   res.send(result);
// });

bookingRouter.get(
  "/:bookingId",
  requireAuth,
  requireRole("passenger", "operator", "admin"),
  bookingController.getBookingById
);
