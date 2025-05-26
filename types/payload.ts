export interface Payload {
  header_size: number;
  header_crc: number;
  major_version: number;
  minor_version: number;
  net_version: number;
  game_type: string;
  properties: Properties;
  content_size: number;
  content_crc: number;
  network_frames: NetworkFrames;
  levels: string[];
  keyframes: Keyframe[];
  debug_info: DebugInfo[];
  tick_marks: TickMark[];
  packages: string[];
  objects: string[];
  names: string[];
  class_indices: ClassIndex[];
  net_cache: NetCache[];
}

export interface ClassIndex {
  class: string;
  index: number;
}

export interface DebugInfo {
  frame: number;
  user: string;
  text: string;
}

export interface Keyframe {
  time: number;
  frame: number;
  position: number;
}

export interface NetCache {
  object_ind: number;
  parent_id: number;
  cache_id: number;
  properties: Property[];
}

export interface Property {
  object_ind: number;
  stream_id: number;
}

export interface NetworkFrames {
  frames: Frame[];
}

export interface Frame {
  time: number;
  delta: number;
  new_actors: NewActor[];
  deleted_actors: number[];
  updated_actors: UpdatedActor[];
}

export interface NewActor {
  actor_id: number;
  name_id: number;
  object_id: number;
  initial_trajectory: InitialTrajectory;
}

export interface InitialTrajectory {
  location: Location | null;
  rotation: Rotation | null;
}

export interface Location {
  x: number;
  y: number;
  z: number;
  w?: number;
}

export interface Rotation {
  yaw: number | null;
  pitch: number | null;
  roll: number | null;
}

export interface UpdatedActor {
  actor_id: number;
  stream_id: number;
  object_id: number;
  attribute: Attribute;
}

export interface Attribute {
  Float?: number;
  ActiveActor?: ActiveActor;
  Int64?: string;
  Int?: number;
  Boolean?: boolean;
  Byte?: number;
  String?: string;
  UniqueId?: UniqueID;
  PartyLeader?: UniqueID | null;
  LoadoutsOnline?: LoadoutsOnline;
  TeamLoadout?: TeamLoadout;
  CamSettings?: CamSettings;
  ReplicatedBoost?: ReplicatedBoost;
  RigidBody?: RigidBody;
  TeamPaint?: TeamPaint;
  Reservation?: Reservation;
  Location?: Location;
  PickupNew?: PickupNew;
  Enum?: number;
  DemolishExtended?: DemolishExtended;
  StatEvent?: StatEvent;
  ExtendedExplosion?: ExtendedExplosion;
}

export interface ActiveActor {
  active: boolean;
  actor: number;
}

export interface CamSettings {
  fov: number;
  height: number;
  angle: number;
  distance: number;
  stiffness: number;
  swivel: number;
  transition: number;
}

export interface DemolishExtended {
  attacker_pri: ActiveActor;
  self_demo: ActiveActor;
  self_demolish: boolean;
  goal_explosion_owner: ActiveActor;
  attacker: ActiveActor;
  victim: ActiveActor;
  attacker_velocity: Location;
  victim_velocity: Location;
}

export interface ExtendedExplosion {
  explosion: Explosion;
  unknown1: boolean;
  secondary_actor: number;
}

export interface Explosion {
  flag: boolean;
  actor: number;
  location: Location;
}

export interface LoadoutsOnline {
  blue: Array<Blue[]>;
  orange: Array<Blue[]>;
  unknown1: boolean;
  unknown2: boolean;
}

export interface Blue {
  unknown: boolean;
  object_ind: number;
  value: Value;
}

export interface Value {
  NewPaint?: number;
  NewColor?: number;
  NewTeamEdition?: number;
  Title?: string;
}

export interface UniqueID {
  system_id: number;
  remote_id: RemoteID;
  local_id: number;
}

export interface RemoteID {
  Steam: string;
}

export interface PickupNew {
  instigator: number | null;
  picked_up: number;
}

export interface ReplicatedBoost {
  grant_count: number;
  boost_amount: number;
  unused1: number;
  unused2: number;
}

export interface Reservation {
  number: number;
  unique_id: UniqueID;
  name: string;
  unknown1: boolean;
  unknown2: boolean;
  unknown3: number;
}

export interface RigidBody {
  sleeping: boolean;
  location: Location;
  rotation: Location;
  linear_velocity: Location | null;
  angular_velocity: Location | null;
}

export interface StatEvent {
  unknown1: boolean;
  object_id: number;
}

export interface TeamLoadout {
  blue: { [key: string]: number };
  orange: { [key: string]: number };
}

export interface TeamPaint {
  team: number;
  primary_color: number;
  accent_color: number;
  primary_finish: number;
  accent_finish: number;
}

export interface Properties {
  TeamSize: number;
  UnfairTeamSize: number;
  Team0Score: number;
  Team1Score: number;
  Goals: Goal[];
  HighLights: HighLight[];
  ReplayName: string;
  ReplayVersion: number;
  ReplayLastSaveVersion: number;
  GameVersion: number;
  BuildID: number;
  Changelist: number;
  BuildVersion: string;
  ReserveMegabytes: number;
  RecordFPS: number;
  KeyframeDelay: number;
  MaxChannels: number;
  MaxReplaySizeMB: number;
  Id: string;
  MapName: string;
  Date: string;
  NumFrames: number;
  MatchType: string;
}

export interface Goal {
  frame: number;
  PlayerName: string;
  PlayerTeam: number;
}

export interface HighLight {
  frame: number;
  CarName: string;
  BallName: string;
  GoalActorName: string;
}

export interface TickMark {
  description: string;
  frame: number;
}
