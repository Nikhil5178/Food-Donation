import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import DonationLib "../lib/donations";
import VolunteerTypes "../types/volunteers";
import VolunteerLib "../lib/volunteers";

mixin (
  accessControlState : AccessControl.AccessControlState,
  volunteerState : VolunteerLib.State,
  donationState : DonationLib.State,
) {
  // Volunteer: create or update own profile
  public shared ({ caller }) func upsertVolunteerProfile(
    input : VolunteerTypes.UpdateProfileInput
  ) : async VolunteerTypes.VolunteerProfilePublic {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    VolunteerLib.upsertProfile(volunteerState, caller, input, Time.now());
  };

  // Get any volunteer's profile (public read)
  public query func getVolunteerProfile(
    volunteerId : CommonTypes.UserId
  ) : async ?VolunteerTypes.VolunteerProfilePublic {
    VolunteerLib.getProfile(volunteerState, volunteerId);
  };

  // Get caller's own volunteer profile
  public query ({ caller }) func getMyVolunteerProfile() : async ?VolunteerTypes.VolunteerProfilePublic {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    VolunteerLib.getProfile(volunteerState, caller);
  };

  // Smart suggestion: top 3 volunteers for a post (by proximity + completion count)
  public query ({ caller }) func suggestVolunteersForPost(
    postId : CommonTypes.PostId
  ) : async [VolunteerTypes.VolunteerSuggestion] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    switch (DonationLib.getPost(donationState, postId)) {
      case (?post) {
        VolunteerLib.suggestVolunteers(volunteerState, post.location.lat, post.location.lng);
      };
      case null Runtime.trap("Post not found");
    };
  };

  // Admin: get top volunteers
  public query ({ caller }) func listTopVolunteers() : async [VolunteerTypes.VolunteerProfilePublic] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: admin only");
    };
    VolunteerLib.listTopVolunteers(volunteerState);
  };
};
