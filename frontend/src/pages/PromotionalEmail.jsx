import React, { useState } from "react";
import { useSendPurchaseCampaignMutation } from "../slices/emailApiSlice";

const SendCampaign = () => {
  const [sendCampaign, { isLoading, data, isError, error }] =
    useSendPurchaseCampaignMutation();
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSend = async () => {
    try {
      await sendCampaign().unwrap();
      setShowConfirmation(false);
    } catch (err) {
      console.error(err);
      setShowConfirmation(false);
    }
  };

  const handleConfirmSend = () => {
    setShowConfirmation(true);
  };

  const handleCancelSend = () => {
    setShowConfirmation(false);
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 p-6 bg-gradient-to-br from-gray-900 to-black shadow-2xl rounded-2xl border border-yellow-400/20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent mb-3">
          Launch Email Campaign
        </h2>
        <p className="text-gray-300">
          Engage recent buyers and nurture potential customers
        </p>
      </div>

      {/* Campaign Statistics */}
      {data && (
        <div className="mb-6 p-6 bg-gray-800/50 border border-yellow-400/30 rounded-xl backdrop-blur-sm">
          <h3 className="font-bold text-yellow-400 mb-4 text-lg flex items-center gap-2">
            <span className="text-2xl">🚀</span>
            Campaign Deployed!
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-900/80 p-4 rounded-lg border border-yellow-400/20">
              <p className="text-sm text-gray-400">Recent Buyers</p>
              <p className="text-2xl font-bold text-yellow-400">
                {data.recentPurchaseUsers}
              </p>
              <p className="text-xs text-gray-500">emails delivered</p>
            </div>
            <div className="bg-gray-900/80 p-4 rounded-lg border border-yellow-400/20">
              <p className="text-sm text-gray-400">New Prospects</p>
              <p className="text-2xl font-bold text-yellow-400">
                {data.noPurchaseUsers}
              </p>
              <p className="text-xs text-gray-500">emails delivered</p>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 border border-yellow-400/30 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-yellow-400 mb-3">
              Confirm Launch
            </h3>
            <p className="text-gray-300 mb-6">
              Ready to deploy this campaign? This will send emails to all
              targeted users.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleCancelSend}
                className="flex-1 px-4 py-3 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-800 transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                disabled={isLoading}
                className="flex-1 px-4 py-3 bg-yellow-500 text-gray-900 font-bold rounded-lg hover:bg-yellow-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Launching..." : "Launch Now"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Action Button */}
      {!data && (
        <button
          onClick={handleConfirmSend}
          disabled={isLoading}
          className="w-full bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
              Launching Campaign...
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5 transition-transform group-hover:scale-110"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
              Launch Campaign
            </>
          )}
        </button>
      )}

      {/* Error Display */}
      {isError && (
        <div className="mt-6 p-4 bg-red-900/20 border border-red-400/30 rounded-xl">
          <div className="flex items-center gap-2 text-red-400 mb-2">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="font-bold">Launch Failed</h3>
          </div>
          <p className="text-red-300">
            {error?.data?.error ||
              error?.message ||
              "System error - please try again"}
          </p>
        </div>
      )}

      {/* Reset Button after Success */}
      {data && (
        <button
          onClick={() => window.location.reload()}
          className="w-full mt-6 bg-gray-800 hover:bg-gray-700 text-yellow-400 font-bold py-4 px-6 rounded-xl border border-yellow-400/20 transition-all duration-200 hover:border-yellow-400/40"
        >
          Prepare New Campaign
        </button>
      )}
    </div>
  );
};

export default SendCampaign;
