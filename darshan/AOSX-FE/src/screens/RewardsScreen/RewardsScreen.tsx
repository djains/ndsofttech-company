import React from "react";
import { useRewardsLogic } from "./RewardsScreenLogic";
import { RewardsScreenUI } from "./RewardsScreenUI";

const RewardsScreen: React.FC = () => {
  const logic = useRewardsLogic();

  return (
    <RewardsScreenUI
      hasLoadedOnce={logic.hasLoadedOnce}
      isLoading={logic.isLoading}
      authLoading={logic.authLoading}
      rewardsData={logic.rewardsData}
      selectedToggle={logic.selectedToggle}
      showModal={logic.showModal}
      claimedReward={logic.claimedReward}
      selectedDay={logic.selectedDay}
      nftsLoading={logic.nftsLoading}
      showUpgradeModal={logic.showUpgradeModal}
      upgrading={logic.upgrading}
      alertModal={logic.alertModal}
      showWalletModal={logic.showWalletModal}
      forceShowUI={logic.forceShowUI}
      handleModalClose={logic.handleModalClose}
      handleChestClick={logic.handleChestClick}
      handleUpgradeToPremium={logic.handleUpgradeToPremium}
      handleToggleChange={logic.handleToggleChange}
      handleWalletConnect={logic.handleWalletConnect}
      setAlertModal={logic.setAlertModal}
      setShowUpgradeModal={logic.setShowUpgradeModal}
      setShowWalletModal={logic.setShowWalletModal}
      navigation={logic.navigation}
    />
  );
};

export default RewardsScreen;
