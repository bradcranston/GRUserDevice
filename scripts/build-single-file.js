const fs = require('fs');
const path = require('path');

// Read the built files
const distPath = path.join(__dirname, '../dist');
const htmlPath = path.join(distPath, 'index.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

// Find all JS and CSS files in dist
const distFiles = fs.readdirSync(distPath);
const jsFiles = distFiles.filter(file => file.endsWith('.js') && !file.endsWith('.map'));
const cssFiles = distFiles.filter(file => file.endsWith('.css'));

let inlinedHtml = htmlContent;

// Inline JavaScript files
jsFiles.forEach(jsFile => {
  const jsPath = path.join(distPath, jsFile);
  const jsContent = fs.readFileSync(jsPath, 'utf8');
  
  // Replace script tag with inline script
  const scriptTagRegex = new RegExp(`<script[^>]*src="[^"]*${jsFile}"[^>]*></script>`, 'g');
  inlinedHtml = inlinedHtml.replace(scriptTagRegex, `<script>${jsContent}</script>`);
});

// Inline CSS files
cssFiles.forEach(cssFile => {
  const cssPath = path.join(distPath, cssFile);
  const cssContent = fs.readFileSync(cssPath, 'utf8');
  
  // Replace link tag with inline style
  const linkTagRegex = new RegExp(`<link[^>]*href="[^"]*${cssFile}"[^>]*>`, 'g');
  inlinedHtml = inlinedHtml.replace(linkTagRegex, `<style>${cssContent}</style>`);
});

// Also handle any remaining relative asset references that Parcel might have created
inlinedHtml = inlinedHtml.replace(/<script[^>]*src="\.\/[^"]*"[^>]*><\/script>/g, (match) => {
  const srcMatch = match.match(/src="\.\/([^"]*)"/);
  if (srcMatch) {
    const fileName = srcMatch[1];
    const filePath = path.join(distPath, fileName);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      return `<script>${content}</script>`;
    }
  }
  return match;
});

// Write the single file
const outputPath = path.join(distPath, 'index-single.html');
fs.writeFileSync(outputPath, inlinedHtml);

console.log('✅ Single HTML file created at:', outputPath);
console.log('📁 File size:', Math.round(fs.statSync(outputPath).size / 1024), 'KB');

// Also copy it as index.html for the upload script
fs.writeFileSync(htmlPath, inlinedHtml);
console.log('✅ Replaced index.html with inlined version');
