import Common "common";

module {
  public type VolunteerProfile = {
    volunteerId : Common.UserId;
    var location : Common.Location;
    var completionCount : Nat;
    var acceptanceCount : Nat;
    var displayName : Text;
    joinedAt : Common.Timestamp;
  };

  // Shared (immutable) version for public API
  public type VolunteerProfilePublic = {
    volunteerId : Common.UserId;
    location : Common.Location;
    completionCount : Nat;
    acceptanceCount : Nat;
    displayName : Text;
    joinedAt : Common.Timestamp;
  };

  public type VolunteerSuggestion = {
    volunteer : VolunteerProfilePublic;
    score : Float;
  };

  public type UpdateProfileInput = {
    location : Common.Location;
    displayName : Text;
  };
};
