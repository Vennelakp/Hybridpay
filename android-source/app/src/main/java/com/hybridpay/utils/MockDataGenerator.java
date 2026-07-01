package com.hybridpay.utils;

import android.content.ContentValues;
import android.database.sqlite.SQLiteDatabase;
import java.util.Random;

public class MockDataGenerator {

    public static void seedDatabase(DatabaseHelper dbHelper, String userId) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        
        // Check if already seeded
        if (db.rawQuery("SELECT * FROM transactions", null).getCount() > 0) return;

        String[] merchants = {"Starbucks Coffee", "Amazon.in", "Shell Petrol", "Netflix Subscription", "Zomato Order"};
        double[] amounts = {450.00, 1299.00, 2500.00, 499.00, 750.50};

        for (int i = 0; i < merchants.length; i++) {
            ContentValues values = new ContentValues();
            values.put("transactionId", "TXN" + (100000 + new Random().nextInt(900000)));
            values.put("userId", userId);
            values.put("merchantName", merchants[i]);
            values.put("amount", amounts[i]);
            values.put("timestamp", System.currentTimeMillis() - (i * 3600000 * 24)); // Spread over days
            values.put("status", i < 3 ? "Completed" : "Pending");
            db.insert("transactions", null, values);
        }
    }
}
