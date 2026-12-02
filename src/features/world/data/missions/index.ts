import { grandmasWeekend } from './grandmasWeekend';
import { wrongKey } from './wrongKey';
import { driverIsLost } from './driverIsLost';
import { wrongPlatform } from './wrongPlatform';
import { waitingForAhYan } from './waitingForAhYan';
import { twoPhones } from './twoPhones';
import { wrongSize } from './wrongSize';
import { WorldMission } from '../../types';
import { buyFruit } from './buyFruit';
import { buyTShirt } from './buyTShirt';
import { feelingUnwell } from './feelingUnwell';
import { mtrDirections } from './mtrDirections';
import { chessInThePark } from './chessInThePark';
import { meetColleague } from './meetColleague';
import { orderBreakfast } from './orderBreakfast';
import { sayHello } from './sayHello';
import { sundayDinner } from './sundayDinner';
import { teaWithNeighbour } from './teaWithNeighbour';
import { yumCha } from './yumCha';
import { takeATaxi } from './takeATaxi';
import { movieNight } from './movieNight';
import { streetSnacks } from './streetSnacks';
import { newCharger } from './newCharger';
import { newHaircut } from './newHaircut';
import { catchTheFerry } from './catchTheFerry';
import { seafoodDinner } from './seafoodDinner';
import { rentABike } from './rentABike';
import { hotDayBeach } from './hotDayBeach';
import { toTheTop } from './toTheTop';
import { meetSomeone } from './meetSomeone';
import { whosWho } from './whosWho';
import { lunchPlans } from './lunchPlans';
import { rainOnTheTrail } from './rainOnTheTrail';
import { typhoonWarning } from './typhoonWarning';
import { aBadCold } from './aBadCold';
import { grandmasSoup } from './grandmasSoup';
import { morningExercise } from './morningExercise';
import { weekendRide } from './weekendRide';
import { dinnerPlans } from './dinnerPlans';
import { bookATable } from './bookATable';
import { salonSmallTalk } from './salonSmallTalk';
import { backFromHoliday } from './backFromHoliday';
import { morningRush } from './morningRush';
import { showMeAround } from './showMeAround';
import { tryItOn } from './tryItOn';
import { tooExpensive } from './tooExpensive';
import { photoAlbum } from './photoAlbum';

/** Playable missions, in display order */
export const MISSIONS: WorldMission[] = [sayHello, orderBreakfast, meetColleague, teaWithNeighbour, buyFruit, chessInThePark, yumCha, mtrDirections, buyTShirt, feelingUnwell, sundayDinner,
  // the original maps' second missions, then Mong Kok and the Island
  takeATaxi, movieNight, streetSnacks, newCharger, newHaircut, catchTheFerry, seafoodDinner, rentABike, hotDayBeach, toTheTop, meetSomeone, whosWho, lunchPlans,
  // second visits for Units 11-15 (Weather, Health, Hobbies, Making plans, Looking back)
  rainOnTheTrail, typhoonWarning, aBadCold, grandmasSoup, morningExercise, weekendRide, dinnerPlans, bookATable, salonSmallTalk, backFromHoliday,
  // Units 16-18 (Day to day)
  morningRush, showMeAround, tryItOn, tooExpensive, photoAlbum,
  // Section 7, Units 19-22 (Getting things done)
  wrongPlatform, waitingForAhYan, twoPhones, wrongSize,
  // Section 8, Units 23-25 (Travel)
  grandmasWeekend, wrongKey, driverIsLost,
];

/** Shown on each place's mission list as "coming soon" */
export const UPCOMING_MISSIONS: { locationId: string; title: string; description: string; recommended: string }[] = [];

export function getMission(id: string): WorldMission | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function missionsAt(locationId: string): WorldMission[] {
  return MISSIONS.filter((m) => m.locationId === locationId);
}

/** Missions that a Learn lesson prepares you for (the lesson is their recommended lesson) */
export function missionsForLesson(lessonId: string): WorldMission[] {
  return MISSIONS.filter((m) => m.recommendedLessonId === lessonId);
}

export function upcomingAt(locationId: string) {
  return UPCOMING_MISSIONS.filter((u) => u.locationId === locationId);
}
