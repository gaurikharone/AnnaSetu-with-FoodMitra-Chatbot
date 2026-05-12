package com.annasetu.model;

public class FoodListing {
    private int id;
    private int donorId;
    private String donorName;
    private String title;
    private String type;
    private int quantity;
    private String description;
    private String location;
    private String city;
    private String pincode;
    private String pickupTime;
    private String expiryTime;
    private String contactPhone;
    private String imagePath;
    private boolean packedOk;
    private boolean notExpiredOk;
    private boolean hygienicOk;
    private boolean recurring;
    private String status;
    private String createdAt;
    private int remainingQuantity; // Calculated field - not stored in DB
    private int requestedByCurrentNgo; // Calculated field - how much this NGO already requested

    public int getRemainingQuantity() { return remainingQuantity; }
    public void setRemainingQuantity(int remainingQuantity) { this.remainingQuantity = remainingQuantity; }
    public int getRequestedByCurrentNgo() { return requestedByCurrentNgo; }
    public void setRequestedByCurrentNgo(int requestedByCurrentNgo) { this.requestedByCurrentNgo = requestedByCurrentNgo; }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public int getDonorId() { return donorId; }
    public void setDonorId(int donorId) { this.donorId = donorId; }
    public String getDonorName() { return donorName; }
    public void setDonorName(String donorName) { this.donorName = donorName; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public String getPickupTime() { return pickupTime; }
    public void setPickupTime(String pickupTime) { this.pickupTime = pickupTime; }
    public String getExpiryTime() { return expiryTime; }
    public void setExpiryTime(String expiryTime) { this.expiryTime = expiryTime; }
    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }
    public boolean isPackedOk() { return packedOk; }
    public void setPackedOk(boolean packedOk) { this.packedOk = packedOk; }
    public boolean isNotExpiredOk() { return notExpiredOk; }
    public void setNotExpiredOk(boolean notExpiredOk) { this.notExpiredOk = notExpiredOk; }
    public boolean isHygienicOk() { return hygienicOk; }
    public void setHygienicOk(boolean hygienicOk) { this.hygienicOk = hygienicOk; }
    public boolean isRecurring() { return recurring; }
    public void setRecurring(boolean recurring) { this.recurring = recurring; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
