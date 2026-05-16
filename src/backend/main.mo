import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import CommonTypes "types/common";
import DonationTypes "types/donations";
import VolunteerTypes "types/volunteers";
import DonationLib "lib/donations";
import VolunteerLib "lib/volunteers";
import DonationsMixin "mixins/donations-api";
import VolunteersMixin "mixins/volunteers-api";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let donationCounter = { var nextPostId = 0 };
  let donationState : DonationLib.State = {
    posts = Map.empty<CommonTypes.PostId, DonationTypes.DonationPost>();
    counter = donationCounter;
  };

  let volunteerState : VolunteerLib.State = {
    profiles = Map.empty<CommonTypes.UserId, VolunteerTypes.VolunteerProfile>();
  };

  include DonationsMixin(accessControlState, donationState, volunteerState);
  include VolunteersMixin(accessControlState, volunteerState, donationState);
};
