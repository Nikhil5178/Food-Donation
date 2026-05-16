import Common "common";

module {
  public type DonationPost = {
    id : Common.PostId;
    donorId : Common.UserId;
    foodType : Text;
    quantity : Text;
    location : Common.Location;
    pickupWindowStart : Common.Timestamp;
    pickupWindowEnd : Common.Timestamp;
    urgency : Common.Urgency;
    description : Text;
    var status : Common.PostStatus;
    var assignedVolunteer : ?Common.UserId;
    createdAt : Common.Timestamp;
    var updatedAt : Common.Timestamp;
  };

  // Shared (immutable) version for public API
  public type DonationPostPublic = {
    id : Common.PostId;
    donorId : Common.UserId;
    foodType : Text;
    quantity : Text;
    location : Common.Location;
    pickupWindowStart : Common.Timestamp;
    pickupWindowEnd : Common.Timestamp;
    urgency : Common.Urgency;
    description : Text;
    status : Common.PostStatus;
    assignedVolunteer : ?Common.UserId;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type CreatePostInput = {
    foodType : Text;
    quantity : Text;
    location : Common.Location;
    pickupWindowStart : Common.Timestamp;
    pickupWindowEnd : Common.Timestamp;
    urgency : Common.Urgency;
    description : Text;
  };

  public type AdminStats = {
    totalPosts : Nat;
    activeRequests : Nat;
    completedPickups : Nat;
  };
};
