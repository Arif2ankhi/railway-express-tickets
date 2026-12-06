import { type ObjectId } from "mongodb";
import {
  bookingCollection,
  type BookingStatus,
} from "../booking/booking.model.ts";

export interface BookingSummary {
  totalBookings: number;
  totalPassengers: number;
  confirmedBookings: number;
  pendingBookings: number;
  paidUnconfirmedBookings: number;
  revenueMinor: number;
}

export interface TrainBookingSummary {
  trainId: string;
  bookings: number;
  passengers: number;
}

export interface RecentBookingSummary {
  bookingReference: string | null;
  status: BookingStatus;
  quantity: number;
  createdAt: string;
}

export interface DashboardSummary {
  bookings: BookingSummary;
  topTrains: TrainBookingSummary[];
  recentBookings: RecentBookingSummary[];
}

interface DashboardSummaryFacet {
  totals: BookingSummary[];
  topTrains: Array<{
    _id: ObjectId;
    bookings: number;
    passengers: number;
  }>;
  recentBookings: RecentBookingSummary[];
}

const emptyTotals: BookingSummary = {
  totalBookings: 0,
  totalPassengers: 0,
  confirmedBookings: 0,
  pendingBookings: 0,
  paidUnconfirmedBookings: 0,
  revenueMinor: 0,
};

const loadDashboardSummary = async (): Promise<DashboardSummary> => {
  const [facet] = await bookingCollection
    .aggregate<DashboardSummaryFacet>([
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                totalBookings: { $sum: 1 },
                totalPassengers: { $sum: "$quantity" },
                confirmedBookings: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "CONFIRMED"] }, 1, 0],
                  },
                },
                pendingBookings: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "PENDING_PAYMENT"] }, 1, 0],
                  },
                },
                paidUnconfirmedBookings: {
                  $sum: {
                    $cond: [{ $eq: ["$status", "PAID_UNCONFIRMED"] }, 1, 0],
                  },
                },
                revenueMinor: {
                  $sum: {
                    $cond: [
                      { $eq: ["$status", "CONFIRMED"] },
                      "$totalPaid.amountMinor",
                      0,
                    ],
                  },
                },
              },
            },
            { $project: { _id: 0 } },
          ],
          topTrains: [
            {
              $group: {
                _id: "$trainId",
                bookings: { $sum: 1 },
                passengers: { $sum: "$quantity" },
              },
            },
            { $sort: { bookings: -1 } },
            { $limit: 5 },
          ],
          recentBookings: [
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            {
              $project: {
                _id: 0,
                bookingReference: 1,
                status: 1,
                quantity: 1,
                createdAt: 1,
              },
            },
          ],
        },
      },
    ])
    .toArray();

  return {
    bookings: facet?.totals[0] ?? emptyTotals,
    topTrains: (facet?.topTrains ?? []).map((train) => ({
      trainId: train._id.toHexString(),
      bookings: train.bookings,
      passengers: train.passengers,
    })),
    recentBookings: facet?.recentBookings ?? [],
  };
};

export default {
  loadDashboardSummary,
};
