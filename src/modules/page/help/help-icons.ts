import {
	mdiAccountGroupOutline,
	mdiAccountMultipleOutline,
	mdiAccountPlus,
	mdiAccountSchoolOutline,
	mdiAlertCircleOutline,
	mdiCogOutline,
	mdiFileDocumentOutline,
	mdiFlagOutline,
	mdiHelpCircleOutline,
	mdiHumanMaleBoard,
	mdiLightbulbOnOutline,
	mdiSchoolOutline,
	mdiShieldAccountVariantOutline,
	mdiTextBoxCheckOutline,
	mdiVideoOutline,
	mdiViewDashboardOutline,
} from "@icons/material";

/** icon keys used in content/help/<locale>/_categories.yml */
const icons: Record<string, string> = {
	rocket: mdiSchoolOutline,
	room: mdiAccountGroupOutline,
	board: mdiViewDashboardOutline,
	admin: mdiCogOutline,
	topic: mdiFileDocumentOutline,
	task: mdiTextBoxCheckOutline,
	class: mdiAccountSchoolOutline,
	problem: mdiAlertCircleOutline,
	help: mdiHelpCircleOutline,
	start: mdiFlagOutline,
	course: mdiHumanMaleBoard,
	"admin-hints": mdiShieldAccountVariantOutline,
	registration: mdiAccountPlus,
	tips: mdiLightbulbOnOutline,
	video: mdiVideoOutline,
	team: mdiAccountMultipleOutline,
};

export const getCategoryIcon = (key: string): string => icons[key] ?? mdiHelpCircleOutline;
