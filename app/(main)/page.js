import Avatar from "@/components/homepage/Avatar";
import PromptSuggestions from "@/components/homepage/PromptSuggestions";

const HomePage = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto max-h-[calc(100vh-160px)]">
      <Avatar />

      <h1 className="text-4xl font-instrument font-semibold text-gray-800 mb-2">
        Hi there
      </h1>
      <h2 className="text-3xl font-instrument font-semibold text-gray-800 mb-6">
        How can I help you today?
      </h2>

      <p className="text-gray-600 text-center max-w-md mb-8 leading-relaxed">
        I&apos;m a professional looking for an AI assistant that helps with
        their workflows, automates routine tasks, and gives valuable insights
        based on real-time data.
      </p>

      <PromptSuggestions />
    </div>
  );
};

export default HomePage;
