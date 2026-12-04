// Ausgewählte Material Design Icons (wie im nuxt-client über @mdi/js, tree-shakebar).
import {
	mdiAccountGroupOutline, mdiAccountKeyOutline, mdiArrowLeft, mdiArrowRight, mdiBriefcaseOutline, mdiCalendarSync,
	mdiCheckCircleOutline, mdiChevronLeft, mdiChevronRight, mdiClipboardCheckOutline, mdiClockOutline, mdiClose,
	mdiCodeTags, mdiDoorOpen, mdiEmailOutline, mdiFlagOutline, mdiFolderMultipleImage, mdiFormatListNumbered,
	mdiHelpCircleOutline, mdiHome, mdiHumanMaleBoard, mdiInformationOutline, mdiLifebuoy, mdiLightbulbOnOutline,
	mdiMagnify, mdiNewspaperVariantOutline, mdiOpenInNew, mdiPencilOutline, mdiRocketLaunchOutline, mdiSchoolOutline,
	mdiShieldAccountOutline, mdiShieldCheckOutline, mdiSwapHorizontal, mdiTableLarge, mdiThumbDownOutline,
	mdiThumbUpOutline, mdiVideoOutline, mdiViewDashboardEditOutline, mdiWrenchOutline, mdiMapMarkerOutline,
	mdiDotsVertical, mdiPlus, mdiViewDashboardOutline, mdiAccountMultipleOutline, mdiBellOutline, mdiMenu,
	mdiAlertOutline, mdiFileDocumentOutline, mdiLinkVariant, mdiArrowExpand, mdiTranslate, mdiLogin, mdiLockReset,
	mdiAccountPlusOutline, mdiPuzzleOutline, mdiLayersOutline, mdiSourceBranch, mdiRobotOutline, mdiDatabaseOutline,
	mdiApplicationBracketsOutline, mdiMonitorDashboard, mdiFormatListChecks, mdiChevronDown, mdiKeyboardReturn,
	mdiHistory, mdiFileTreeOutline, mdiFilterVariant,
} from "@mdi/js";

export const icons: Record<string, string> = {
	mdiAccountGroupOutline, mdiAccountKeyOutline, mdiArrowLeft, mdiArrowRight, mdiBriefcaseOutline, mdiCalendarSync,
	mdiCheckCircleOutline, mdiChevronLeft, mdiChevronRight, mdiClipboardCheckOutline, mdiClockOutline, mdiClose,
	mdiCodeTags, mdiDoorOpen, mdiEmailOutline, mdiFlagOutline, mdiFolderMultipleImage, mdiFormatListNumbered,
	mdiHelpCircleOutline, mdiHome, mdiHumanMaleBoard, mdiInformationOutline, mdiLifebuoy, mdiLightbulbOnOutline,
	mdiMagnify, mdiNewspaperVariantOutline, mdiOpenInNew, mdiPencilOutline, mdiRocketLaunchOutline, mdiSchoolOutline,
	mdiShieldAccountOutline, mdiShieldCheckOutline, mdiSwapHorizontal, mdiTableLarge, mdiThumbDownOutline,
	mdiThumbUpOutline, mdiVideoOutline, mdiViewDashboardEditOutline, mdiWrenchOutline, mdiMapMarkerOutline,
	mdiDotsVertical, mdiPlus, mdiViewDashboardOutline, mdiAccountMultipleOutline, mdiBellOutline, mdiMenu,
	mdiAlertOutline, mdiFileDocumentOutline, mdiLinkVariant, mdiArrowExpand, mdiTranslate, mdiLogin, mdiLockReset,
	mdiAccountPlusOutline, mdiPuzzleOutline, mdiLayersOutline, mdiSourceBranch, mdiRobotOutline, mdiDatabaseOutline,
	mdiApplicationBracketsOutline, mdiMonitorDashboard, mdiFormatListChecks, mdiChevronDown, mdiKeyboardReturn,
	mdiHistory, mdiFileTreeOutline, mdiFilterVariant,
};
export const icon = (name?: string) => (name && icons[name]) || mdiHelpCircleOutline;
