import { Welcome, City, Locality } from './Onboarding.jsx';
import { Gallery, Doc } from './Explore.jsx';
import { FoodV2 } from './FoodV2.jsx';
import { RoomExplorer, Compare } from './RoomExplorer.jsx';
import { Reserved } from './Reserve.jsx';
import { ExploreHome, DetailV2 } from './ExploreV2.jsx';
import { ScheduleV2, ReserveV2 } from './BookingV2.jsx';
import { Resident, RewardsScreen } from './Resident.jsx';
import { Chat } from './Assistant.jsx';
import { ReportIssue, TicketDetail } from './Issues.jsx';
import { Roommate } from './Roommate.jsx';
import { MoveOut } from './MoveOut.jsx';
import { Visits, AboutUs, Contact } from './Info.jsx';
import { ProfileV2, EditProfile } from './ProfileV2.jsx';

const shared = { editprofile: EditProfile, food: FoodV2, doc: Doc, explorer: RoomExplorer, roommate: Roommate, aboutus: AboutUs, contact: Contact };

/** App 1 – Explore: discover, explore in 3D, compare, visit and reserve a home. */
export const EXPLORE_SCREENS = {
  ...shared,
  welcome: Welcome, city: City, locality: Locality,
  // v2: redesigned home (tabs), listing-style detail, calendar-based booking
  home: ExploreHome, detail: DetailV2, gallery: Gallery, schedule: ScheduleV2, compare: Compare,
  reserve: ReserveV2, reserved: Reserved,
  profile: ProfileV2, visits: Visits,
};

/** App 2 – Resident: opens once a room is taken (daily living + move-out). */
export const RESIDENT_SCREENS = {
  ...shared,
  welcome: Welcome, resident: Resident, chat: Chat, profile: ProfileV2,
  report: ReportIssue, ticket: TicketDetail, rewards: RewardsScreen, moveout: MoveOut,
};
