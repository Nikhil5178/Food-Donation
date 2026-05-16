import CommonTypes "../types/common";
import VolunteerTypes "../types/volunteers";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Time "mo:core/Time";

module {
  public type State = {
    profiles : Map.Map<CommonTypes.UserId, VolunteerTypes.VolunteerProfile>;
  };

  public func toPublic(profile : VolunteerTypes.VolunteerProfile) : VolunteerTypes.VolunteerProfilePublic {
    {
      volunteerId = profile.volunteerId;
      location = profile.location;
      completionCount = profile.completionCount;
      acceptanceCount = profile.acceptanceCount;
      displayName = profile.displayName;
      joinedAt = profile.joinedAt;
    };
  };

  public func upsertProfile(
    state : State,
    volunteerId : CommonTypes.UserId,
    input : VolunteerTypes.UpdateProfileInput,
    now : CommonTypes.Timestamp,
  ) : VolunteerTypes.VolunteerProfilePublic {
    switch (state.profiles.get(volunteerId)) {
      case (?existing) {
        existing.displayName := input.displayName;
        existing.location := input.location;
        toPublic(existing);
      };
      case null {
        let profile : VolunteerTypes.VolunteerProfile = {
          volunteerId;
          var location = input.location;
          var completionCount = 0;
          var acceptanceCount = 0;
          var displayName = input.displayName;
          joinedAt = now;
        };
        state.profiles.add(volunteerId, profile);
        toPublic(profile);
      };
    };
  };

  public func getProfile(
    state : State,
    volunteerId : CommonTypes.UserId,
  ) : ?VolunteerTypes.VolunteerProfilePublic {
    switch (state.profiles.get(volunteerId)) {
      case (?p) ?toPublic(p);
      case null null;
    };
  };

  public func incrementCompletionCount(
    state : State,
    volunteerId : CommonTypes.UserId,
  ) {
    switch (state.profiles.get(volunteerId)) {
      case (?p) { p.completionCount += 1 };
      case null {};
    };
  };

  public func incrementAcceptanceCount(
    state : State,
    volunteerId : CommonTypes.UserId,
  ) {
    switch (state.profiles.get(volunteerId)) {
      case (?p) { p.acceptanceCount += 1 };
      case null {};
    };
  };

  // Haversine distance in km between two lat/lng points
  func haversineKm(lat1 : Float, lng1 : Float, lat2 : Float, lng2 : Float) : Float {
    let r : Float = 6371.0;
    let toRad = func(deg : Float) : Float { deg * 3.14159265358979 / 180.0 };
    let dLat = toRad(lat2 - lat1);
    let dLng = toRad(lng2 - lng1);
    let a =
      Float.sin(dLat / 2.0) * Float.sin(dLat / 2.0) +
      Float.cos(toRad(lat1)) * Float.cos(toRad(lat2)) *
      Float.sin(dLng / 2.0) * Float.sin(dLng / 2.0);
    let c = 2.0 * Float.arctan2(Float.sqrt(a), Float.sqrt(1.0 - a));
    r * c;
  };

  public func suggestVolunteers(
    state : State,
    postLat : Float,
    postLng : Float,
  ) : [VolunteerTypes.VolunteerSuggestion] {
    let profiles = state.profiles.values()
      .map(func(p) { p })
      .toArray();

    if (profiles.size() == 0) return [];

    // Compute distances
    let distances = profiles.map(
      func(p) { haversineKm(postLat, postLng, p.location.lat, p.location.lng) }
    );

    // Find max distance and max completion count for normalization
    var maxDist : Float = 1.0;
    var maxCount : Nat = 1;
    distances.forEach(func(d : Float) { if (d > maxDist) maxDist := d });
    profiles.forEach(func(p : VolunteerTypes.VolunteerProfile) {
      if (p.completionCount > maxCount) maxCount := p.completionCount;
    });

    // Score: 50% proximity (inverted, normalized) + 50% completion count (normalized)
    let scored = profiles.mapEntries(
      func(p, i) {
        let distScore = 1.0 - (distances[i] / maxDist);
        let countScore = if (maxCount.toFloat() == 0.0) 0.0 else p.completionCount.toFloat() / maxCount.toFloat();
        let score = 0.5 * distScore + 0.5 * countScore;
        { volunteer = toPublic(p); score };
      }
    );

    // Sort descending by score, return top 3
    let sorted = scored.sort(func(a : VolunteerTypes.VolunteerSuggestion, b : VolunteerTypes.VolunteerSuggestion) : { #less; #equal; #greater } {
      if (b.score > a.score) #less
      else if (b.score < a.score) #greater
      else #equal;
    });

    if (sorted.size() <= 3) sorted
    else sorted.sliceToArray(0, 3);
  };

  public func listTopVolunteers(state : State) : [VolunteerTypes.VolunteerProfilePublic] {
    let all = state.profiles.values()
      .map(func(p) { toPublic(p) })
      .toArray();
    let sorted = all.sort(func(a : VolunteerTypes.VolunteerProfilePublic, b : VolunteerTypes.VolunteerProfilePublic) : { #less; #equal; #greater } {
      if (b.completionCount > a.completionCount) #less
      else if (b.completionCount < a.completionCount) #greater
      else #equal;
    });
    if (sorted.size() <= 10) sorted
    else sorted.sliceToArray(0, 10);
  };
};
