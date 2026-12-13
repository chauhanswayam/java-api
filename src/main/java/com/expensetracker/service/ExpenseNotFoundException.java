package com.expensetracker.service;

public class ExpenseNotFoundException extends RuntimeException {
    public ExpenseNotFoundException(Long id) {
        super("Expense not found with ID: " + id);
    }
}
