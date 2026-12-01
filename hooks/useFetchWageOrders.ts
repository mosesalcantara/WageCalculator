import * as models from "@/db/schema";
import { Db, WageOrder } from "@/types/globals";
import { parseDate, parseNumber, toastVisibilityTime } from "@/utils/globals";
import { useCallback, useEffect } from "react";
import Toast from "react-native-toast-message";
import { useImmer } from "use-immer";

const useFetchWageOrders = (db: Db) => {
  const [wageOrders, setWageOrders] = useImmer<WageOrder[] | undefined>(
    undefined,
  );

  const handleFetch = useCallback(async () => {
    try {
      const seed = async () => {
        // Wage Orders of each region
        const regionNCRWageOrders = [
        ];
        
        const regioncarWageOrders = [
          {
            name: "CAR-21",
            date: "2022-06-14",
            less_than_ten: 470,
            ten_or_more: 470,
          },
          {
            name: "CAR-22",
            date: "2023-12-05",
            less_than_ten: 430,
            ten_or_more: 430,
          },
          {
            name: "CAR-23",
            date: "2024-12-24",
            less_than_ten: 470,
            ten_or_more: 470,
          },
          {
            name: "CAR-24",
            date: "2025-12-30",
            less_than_ten: 505,
            ten_or_more: 505,
          }
        ];
        const region1WageOrders = [
          {
            name: "RB 1-22",
            date: "2023-11-06",
            less_than_ten: 402,
            ten_or_more: 435,
          },
          {
            name: "RB 1-23",
            date: "2024-11-07",
            less_than_ten: 435,
            ten_or_more: 468,
          },
          {
            name: "RB 1-24",
            date: "2025-11-19",
            less_than_ten: 480,
            ten_or_more: 505,
          },
        ];

        const mimaropaWageOrders = [
          {
            name: "RB-MIMAROPA-09",
            date: "2019-02-01",
            less_than_ten: 283,
            ten_or_more: 320,
          },
          {
            name: "RB-MIMAROPA-10",
            date: "2022-06-10",
            less_than_ten: 329,
            ten_or_more: 355,
          },
          {
            name: "RB-MIMAROPA-11",
            date: "2023-12-07",
            less_than_ten: 369,
            ten_or_more: 395,
          },
          {
            name: "RB-MIMAROPA-12",
            date: "2024-12-23",
            less_than_ten: 404,
            ten_or_more: 430,
          },
          {
            name: "RB-MIMAROPA-13",
            date: "2026-01-01",
            less_than_ten: 455,
            ten_or_more: 455,
          },
        ];

        const region5WageOrders = [
          {
            name: "RBV-18",
            date: "2023-06-02",
            less_than_ten: 280,
            ten_or_more: 290,
          },
          {
            name: "RBV-19a",
            date: "2018-09-21",
            less_than_ten: 295,
            ten_or_more: 305,
          },
          {
            name: "RBV-19b",
            date: "2019-05-01",
            less_than_ten: 310,
            ten_or_more: 310,
          },
          {
            name: "RBV-20a",
            date: "2022-11-19",
            less_than_ten: 345,
            ten_or_more: 345,
          },
          {
            name: "RBV-20a",
            date: "2022-06-18",
            less_than_ten: 365,
            ten_or_more: 365,
          },
          {
            name: "RBV-20b",
            date: "2022-12-01",
            less_than_ten: 365,
            ten_or_more: 365,
          },
          {
            name: "RBV-20b",
            date: "2022-12-01",
            less_than_ten: 365,
            ten_or_more: 365,
          },
          {
            name: "RBV-21",
            date: "2023-12-01",
            less_than_ten: 395,
            ten_or_more: 395,
          },
          {
            name: "RBV-22a",
            date: "2025-04-05",
            less_than_ten: 415,
            ten_or_more: 415,
          },
          {
            name: "RBV-22b",
            date: "2025-12-01",
            less_than_ten: 435,
            ten_or_more: 435,
          },
          {
            name: "RBV-23a",
            date: "2025-04-08",
            less_than_ten: 455,
            ten_or_more: 455,
          },
          {
            name: "RBV-23b",
            date: "2025-12-01",
            less_than_ten: 480,
            ten_or_more: 480,
          },
        ];

        const region6WageOrders = [

        ];

        const region7WageOrders = [
        ];

        const region8WageOrders = [
        ];

        const region9WageOrders = [
        ];
        
        const region10WageOrders = [
        ];

        const initialWageOrders = [
          ...regioncarWageOrders,
          ...region1WageOrders,
          ...mimaropaWageOrders,
          ...region5WageOrders,
        ];

        await db.insert(models.wageOrders).values(initialWageOrders);
      };

      const wageOrders = await db.query.wageOrders.findMany();

      if (wageOrders.length === 0) {
        await seed();
        handleFetch();
      }

      const sortedWageOrders = [...wageOrders].sort((a, b) => {
        return parseNumber(parseDate(a.date)) - parseNumber(parseDate(b.date));
      });

      setWageOrders(sortedWageOrders);
    } catch (error) {
      console.error(error);

      Toast.show({
        type: "error",
        text1: "An Error Has Occured. Please Try Again.",
        visibilityTime: toastVisibilityTime,
      });
    }
  }, [setWageOrders]);

  useEffect(() => {
    handleFetch();
  }, [handleFetch]);

  return { wageOrders, setWageOrders, refetch: handleFetch };
};

export default useFetchWageOrders;
