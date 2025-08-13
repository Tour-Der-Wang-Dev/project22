import React, { useState, useEffect } from 'react';
import { MoreHorizontal, Star, Clock, Tag, RefreshCw, Lightbulb } from 'lucide-react';
import { databaseService, ContentIdea } from '../../services/databaseService';
import { formatDistanceToNow } from 'date-fns';

interface IdeaBoardProps {
  refreshTrigger?: number;
}

const IdeaBoard: React.FC<IdeaBoardProps> = ({ refreshTrigger = 0 }) => {
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIdeas();
  }, [refreshTrigger]);

  const loadIdeas = async () => {
    setLoading(true);
    try {
      const ideasData = await databaseService.getIdeas();
      setIdeas(ideasData);
    } catch (error) {
      console.error('Failed to load ideas:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'low':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-neutral-100 text-neutral-700 border-neutral-200';
    }
  };

  const getStageColor = (status: string) => {
    switch (status) {
      case 'research':
        return 'bg-blue-100 text-blue-600';
      case 'outline':
        return 'bg-purple-100 text-purple-600';
      case 'draft':
        return 'bg-sage/10 text-sage';
      case 'review':
        return 'bg-amber-100 text-amber-600';
      case 'published':
        return 'bg-emerald-100 text-emerald-600';
      default:
        return 'bg-neutral-100 text-neutral-600';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-neutral-900">Idea Board</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={loadIdeas}
            className="text-neutral-500 hover:text-neutral-700 transition-colors duration-200"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button className="text-neutral-500 hover:text-neutral-700 transition-colors duration-200">
            <Star className="w-4 h-4" />
          </button>
          <button className="text-neutral-500 hover:text-neutral-700 transition-colors duration-200">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 border border-neutral-200 rounded-xl animate-pulse">
              <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-neutral-200 rounded w-full mb-3"></div>
              <div className="flex space-x-2">
                <div className="h-6 bg-neutral-200 rounded w-16"></div>
                <div className="h-6 bg-neutral-200 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      ) : ideas.length === 0 ? (
        <div className="text-center py-8 text-neutral-500">
          <Lightbulb className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
          <p>No ideas yet. Create your first content idea!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {ideas.map((idea) => (
            <div
              key={idea.id}
              className="p-4 border border-neutral-200 rounded-xl hover:border-neutral-300 transition-all duration-200 hover:shadow-soft group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-neutral-900 mb-2 group-hover:text-sage transition-colors duration-200">
                    {idea.title}
                  </h3>
                  <p className="text-neutral-600 text-sm mb-3 line-clamp-2">
                    {idea.description}
                  </p>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-neutral-100 rounded-lg">
                  <MoreHorizontal className="w-4 h-4 text-neutral-500" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getPriorityColor(idea.priority)}`}>
                    {idea.priority}
                  </span>
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getStageColor(idea.status)}`}>
                    {idea.status}
                  </span>
                </div>
                <div className="flex items-center text-xs text-neutral-500">
                  <Clock className="w-3 h-3 mr-1" />
                  {idea.created_at ? formatDistanceToNow(new Date(idea.created_at), { addSuffix: true }) : 'Unknown'}
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-100">
                <div className="flex flex-wrap gap-1">
                  {idea.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-lg bg-neutral-100 text-neutral-600 text-xs"
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                  {idea.tags.length > 3 && (
                    <span className="text-xs text-neutral-500">+{idea.tags.length - 3} more</span>
                  )}
                </div>
                <span className="text-xs text-neutral-500 font-medium">{idea.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default IdeaBoard;
