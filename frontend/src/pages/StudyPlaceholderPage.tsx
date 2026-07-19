import { useLocation } from "react-router-dom";
import type { StudySession } from "../api/types";
import { EmptyState } from "../components/atoms/AsyncState";
export function StudyPlaceholderPage(){const session=(useLocation().state as {session?:StudySession}|null)?.session;return <EmptyState title={session?.nextExercise?"Session ready":"Nothing due right now"} message={session?.nextExercise?"The exercise screen is loading next.":"Come back later for another review."}/>;}
