import CommonTypes "../types/common";
import DonationTypes "../types/donations";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Principal "mo:core/Principal";

module {
  public type State = {
    posts : Map.Map<CommonTypes.PostId, DonationTypes.DonationPost>;
    counter : { var nextPostId : Nat };
  };

  public func toPublic(post : DonationTypes.DonationPost) : DonationTypes.DonationPostPublic {
    {
      id = post.id;
      donorId = post.donorId;
      foodType = post.foodType;
      quantity = post.quantity;
      location = post.location;
      pickupWindowStart = post.pickupWindowStart;
      pickupWindowEnd = post.pickupWindowEnd;
      urgency = post.urgency;
      description = post.description;
      status = post.status;
      assignedVolunteer = post.assignedVolunteer;
      createdAt = post.createdAt;
      updatedAt = post.updatedAt;
    };
  };

  public func createPost(
    state : State,
    donorId : CommonTypes.UserId,
    input : DonationTypes.CreatePostInput,
    now : CommonTypes.Timestamp,
  ) : DonationTypes.DonationPostPublic {
    let id = state.counter.nextPostId;
    state.counter.nextPostId += 1;
    let post : DonationTypes.DonationPost = {
      id;
      donorId;
      foodType = input.foodType;
      quantity = input.quantity;
      location = input.location;
      pickupWindowStart = input.pickupWindowStart;
      pickupWindowEnd = input.pickupWindowEnd;
      urgency = input.urgency;
      description = input.description;
      var status = #open;
      var assignedVolunteer = null;
      createdAt = now;
      var updatedAt = now;
    };
    state.posts.add(id, post);
    toPublic(post);
  };

  public func getPost(
    state : State,
    id : CommonTypes.PostId,
  ) : ?DonationTypes.DonationPostPublic {
    switch (state.posts.get(id)) {
      case (?post) ?toPublic(post);
      case null null;
    };
  };

  public func listOpenPosts(state : State) : [DonationTypes.DonationPostPublic] {
    state.posts.values()
      .filter(func(p : DonationTypes.DonationPost) : Bool { p.status == #open })
      .map<DonationTypes.DonationPost, DonationTypes.DonationPostPublic>(func(p) { toPublic(p) })
      .toArray();
  };

  public func listAllPosts(state : State) : [DonationTypes.DonationPostPublic] {
    state.posts.values()
      .map<DonationTypes.DonationPost, DonationTypes.DonationPostPublic>(func(p) { toPublic(p) })
      .toArray();
  };

  public func acceptPost(
    state : State,
    postId : CommonTypes.PostId,
    volunteerId : CommonTypes.UserId,
    now : CommonTypes.Timestamp,
  ) : Bool {
    switch (state.posts.get(postId)) {
      case (?post) {
        if (post.status != #open) return false;
        post.status := #assigned;
        post.assignedVolunteer := ?volunteerId;
        post.updatedAt := now;
        true;
      };
      case null false;
    };
  };

  public func markFulfilled(
    state : State,
    postId : CommonTypes.PostId,
    volunteerId : CommonTypes.UserId,
    now : CommonTypes.Timestamp,
  ) : Bool {
    switch (state.posts.get(postId)) {
      case (?post) {
        if (post.status != #assigned) return false;
        switch (post.assignedVolunteer) {
          case (?v) {
            if (not Principal.equal(v, volunteerId)) return false;
          };
          case null return false;
        };
        post.status := #completed;
        post.updatedAt := now;
        true;
      };
      case null false;
    };
  };

  public func searchPosts(
    state : State,
    searchTerm : Text,
  ) : [DonationTypes.DonationPostPublic] {
    let term = searchTerm.toLower();
    state.posts.values()
      .filter(func(p : DonationTypes.DonationPost) : Bool {
        p.foodType.toLower().contains(#text term) or
        p.location.address.toLower().contains(#text term) or
        p.donorId.toText().contains(#text term) or
        p.description.toLower().contains(#text term)
      })
      .map<DonationTypes.DonationPost, DonationTypes.DonationPostPublic>(func(p) { toPublic(p) })
      .toArray();
  };

  public func getStats(state : State) : DonationTypes.AdminStats {
    var total = 0;
    var active = 0;
    var completed = 0;
    state.posts.values().forEach(func(p : DonationTypes.DonationPost) {
      total += 1;
      switch (p.status) {
        case (#open or #assigned) { active += 1 };
        case (#completed) { completed += 1 };
      };
    });
    { totalPosts = total; activeRequests = active; completedPickups = completed };
  };
};
