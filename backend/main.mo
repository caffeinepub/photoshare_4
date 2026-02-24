import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public type UserProfile = {
    name : Text;
  };

  public type PhotoId = Text;
  public type PhotoMetadata = {
    uploader : Principal;
    title : ?Text;
    description : ?Text;
    uploadTime : Time.Time;
    image : Storage.ExternalBlob;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let photos = Map.empty<PhotoId, PhotoMetadata>();
  var photoCounter = 0;

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func uploadPhoto(title : ?Text, description : ?Text, image : Storage.ExternalBlob) : async PhotoId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can upload photos");
    };

    let photoId = photoCounter.toText();
    photoCounter += 1;
    let metadata : PhotoMetadata = {
      uploader = caller;
      title;
      description;
      uploadTime = Time.now();
      image;
    };

    photos.add(photoId, metadata);
    photoId;
  };

  public query func getPhoto(photoId : PhotoId) : async PhotoMetadata {
    switch (photos.get(photoId)) {
      case (?metadata) { metadata };
      case (null) { Runtime.trap("Photo not found") };
    };
  };

  public query func getAllPhotos() : async [PhotoMetadata] {
    photos.values().toArray();
  };

  public query func getUserPhotos(user : Principal) : async [PhotoMetadata] {
    photos.values().filter(func(photo) { photo.uploader == user }).toArray();
  };
};
