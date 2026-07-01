package com.hybridpay.models;

public class TransactionModel {
    public String transactionId;
    public String userId;
    public String merchantName;
    public double amount;
    public long timestamp;
    public String status;

    public TransactionModel() {
        // Required for Firestore
    }

    public TransactionModel(String transactionId, String userId, String merchantName, double amount, long timestamp, String status) {
        this.transactionId = transactionId;
        this.userId = userId;
        this.merchantName = merchantName;
        this.amount = amount;
        this.timestamp = timestamp;
        this.status = status;
    }
}
