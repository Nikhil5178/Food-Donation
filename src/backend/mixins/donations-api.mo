import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import DonationTypes "../types/donations";
import DonationLib "../lib/donations";
import VolunteerLib "../lib/volunteers";
import Array "mo:core/Array";
import Principal "mo:core/Principal";

mixin (
  accessControlState : AccessControl.AccessControlState,
  donationState : DonationLib.State,
  volunteerState : VolunteerLib.State,
) {
  // Donor: create a new food donation post
  public shared ({ caller }) func createDonationPost(
    input : DonationTypes.CreatePostInput
  ) : async DonationTypes.DonationPostPublic {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: must be logged in to create a donation post");
    };
    DonationLib.createPost(donationState, caller, input, Time.now());
  };

  // Volunteer / public: list all open posts
  public query func listOpenPosts() : async [DonationTypes.DonationPostPublic] {
    DonationLib.listOpenPosts(donationState);
  };

  // Donor: list own posts
  public query ({ caller }) func listMyPosts() : async [DonationTypes.DonationPostPublic] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    DonationLib.listAllPosts(donationState).filter<DonationTypes.DonationPostPublic>(
      func(p) { Principal.equal(p.donorId, caller) }
    );
  };

  // Admin: list ALL posts
  public query ({ caller }) func listAllPosts() : async [DonationTypes.DonationPostPublic] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: admin only");
    };
    DonationLib.listAllPosts(donationState);
  };

  // Get a single post by ID (any authenticated user)
  public query func getDonationPost(postId : CommonTypes.PostId) : async ?DonationTypes.DonationPostPublic {
    DonationLib.getPost(donationState, postId);
  };

  // Volunteer: accept an open post
  public shared ({ caller }) func acceptDonationPost(
    postId : CommonTypes.PostId
  ) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let accepted = DonationLib.acceptPost(donationState, postId, caller, now);
    if (accepted) {
      VolunteerLib.incrementAcceptanceCount(volunteerState, caller);
    };
    accepted;
  };

  // Volunteer: mark a post as fulfilled
  public shared ({ caller }) func markPostFulfilled(
    postId : CommonTypes.PostId
  ) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let fulfilled = DonationLib.markFulfilled(donationState, postId, caller, now);
    if (fulfilled) {
      VolunteerLib.incrementCompletionCount(volunteerState, caller);
    };
    fulfilled;
  };

  // Admin: search posts by donor name / location / food type
  public query ({ caller }) func searchPosts(searchTerm : Text) : async [DonationTypes.DonationPostPublic] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: admin only");
    };
    DonationLib.searchPosts(donationState, searchTerm);
  };

  // Admin: get platform stats
  public query ({ caller }) func getAdminStats() : async DonationTypes.AdminStats {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: admin only");
    };
    DonationLib.getStats(donationState);
  };
};
