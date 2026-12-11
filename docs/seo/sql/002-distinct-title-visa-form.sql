-- /如何填寫越南簽證表格/ had exactly the same <title> as /越南簽證2023-越南簽證辦理服務與教學快來越南旅遊/
-- (both posts carry the WordPress title "越南簽證2023-越南簽證辦理服務與教學!快來越南旅遊").
-- Give the form guide its own SEO title (the visible H1 is unchanged; editable later in the EmDash SEO panel).
UPDATE _emdash_seo SET seo_title = '如何填寫越南落地簽證表格？填寫範例教學'
WHERE collection = 'posts'
  AND content_id = (SELECT id FROM ec_posts WHERE slug = '%e5%a6%82%e4%bd%95%e5%a1%ab%e5%af%ab%e8%b6%8a%e5%8d%97%e7%b0%bd%e8%ad%89%e8%a1%a8%e6%a0%bc');
-- Rollback:
-- UPDATE _emdash_seo SET seo_title = NULL WHERE collection='posts' AND content_id = (SELECT id FROM ec_posts WHERE slug = '%e5%a6%82%e4%bd%95%e5%a1%ab%e5%af%ab%e8%b6%8a%e5%8d%97%e7%b0%bd%e8%ad%89%e8%a1%a8%e6%a0%bc');
