using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using RizzologyBackend.Models;

namespace RizzologyBackend.Services
{
    public interface IOpenAiService
    {
        Task<CompatibilityResult> AnalyzeRelationshipAsync(
            string name1, 
            DateTime dob1, 
            string? gender1,
            List<QuizResponse> responses,
            string? name2 = null, 
            DateTime? dob2 = null);
    }
}
