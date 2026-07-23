import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RegexService {
  
  generateDateRegex(format: string): RegExp {
    const tokenMap: Record<string, string> = {
      'YYYY': '\\d{4}',
      'MM': '\\d{2}',
      'DD': '\\d{2}',
      'HH': '\\d{2}',
      'mm': '\\d{2}',
      'ss': '\\d{2}',
    };
  
    // Sort keys by length descending to match 'YYYY' before 'YY', etc.
    const sortedTokens = Object.keys(tokenMap).sort((a, b) => b.length - a.length);
  
    // Escape separators (e.g., '-', '/')
    let regexStr = format.replace(/[-/:.\s]/g, (sep) => `\\${sep}`);
  
    // Replace format tokens with regex
    for (const token of sortedTokens) {
      const regexPart = tokenMap[token];
      const regexToken = new RegExp(token, 'g');
      regexStr = regexStr.replace(regexToken, regexPart);
    }
  
    return new RegExp(`^${regexStr}$`);
  }
}
