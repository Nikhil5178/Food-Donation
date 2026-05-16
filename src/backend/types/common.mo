module {
  public type UserId = Principal;
  public type PostId = Nat;
  public type Timestamp = Int;

  public type Urgency = {
    #normal;
    #high;
  };

  public type PostStatus = {
    #open;
    #assigned;
    #completed;
  };

  public type Location = {
    address : Text;
    lat : Float;
    lng : Float;
  };
};
