from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.enum.section import WD_SECTION

out='outputs/游戏角色海报2_5D空间重建演讲稿.docx'
slides=[
('封面','各位老师好，我的课程项目题目是《基于 AI 深度估计的游戏角色海报 2.5D 空间重建与交互式动态呈现》。项目定位是影视技术课程的研究型前期策划，也希望把它发展为未来研究生毕设的 Pilot Study。今天我会说明问题来源、技术链、验证计划和预期成果。'),
('研究背景与项目动机','项目的动机来自游戏宣发视觉与交互展示之间的落差。静态 Key Art 常常拥有强烈的空间设计和镜头感，但在手机端只能以平面图片观看。我们希望保留原海报的美术语言，同时给观众带来可感知的空间层次和轻量互动。'),
('核心问题','本项目的核心判断是，AI 输出的相对深度只能描述图像中大致的远近关系，它不能直接承担视觉呈现的责任。对于游戏海报，人物轮廓、发丝、武器、半透明特效和背景遮挡都会被模型压缩或误判。如果直接把深度贴进 WebGL，画面很容易露出空洞或者产生错误视差。'),
('项目目标与研究内容','因此，项目目标不是只跑通一个深度模型，而是建立一条能够复用的前期流程。流程包括深度生成、错误归因、面向视觉表现的深度修订、2.5D 重建和移动端交互。最后会用明确的视觉检查项评价它是否适合展示。'),
('案例素材','这一页预留给我的案例素材。正式汇报时，会放入一张竖版游戏角色海报，并标注它在流程中的角色。选择素材时会优先考虑人物、武器、特效与前后景关系都比较明显的 Key Art，这样更适合展示深度估计的优势和局限。'),
('AI 单目深度估计原理','技术链的第一步使用 Depth Anything V2。它从单张 RGB 图像输出相对深度图。这里的“相对”很重要，模型输出不对应真实毫米或米的深度，而是提供前后层次线索。它为后续分层提供起点，但不替代人工或规则驱动的视觉判断。'),
('AI Depth 到 Artistic Depth Refinement','第二步是本项目的研究重点，也就是从模型预测到艺术化深度修订。先用错误分析把问题归类，再根据画面构图和运动需求进行修订。比如，武器为了保持剪影完整，可能需要被设为更靠前的稳定层；半透明特效则可能拆成独立的浅层，而不是完全服从模型灰度。'),
('2.5D 空间重建技术方案','完成深度修订后，项目采用 2.5D 而非完整三维重建。具体来说，会把海报拆成有限的平面或网格层，并依据修订深度设置 Z 轴位置。渲染端通过小幅相机或层位移产生视差。这个方案兼顾网页实时性与美术控制，也更符合课程阶段的可实现范围。'),
('效果对比与验证示意','这页用于展示方法链的效果对比，而不是提前宣称已经得到实验结果。正式演示时，左边放原海报，中间放深度图，右边放 2.5D 的录屏或截图。三张图下方可以简短标注本次修订处理了什么问题，例如武器边缘、人物发丝或背景露空。'),
('移动端交互与系统架构','交互层面，系统把触摸输入映射为有限幅度的相机或层移动。手机端可以优先使用拖拽和陀螺仪可选输入，但在课程原型阶段，触摸拖拽就足够验证空间感。架构上，离线阶段生成素材，网页端负责加载、渲染和交互。'),
('技术难点、风险及解决方案','技术风险主要集中在四个方面。第一，模型深度与美术层级不一致。第二，发丝、透明特效这类复杂边缘容易产生噪声。第三，视差移动后会露出图像中原本被遮挡的区域。第四，移动端性能受纹理尺寸和绘制成本限制。对应策略不是承诺一次性解决，而是把每类问题纳入可检查、可降级的流程。'),
('项目计划、预期成果与研究价值','项目计划以最小闭环为先。先跑通深度生成和可视化，再完成错误分析与修订规则，随后进入网页端 2.5D 原型，最后再做移动端适配与展示整理。预期成果包括一套可替换素材的原型、过程记录以及可以复用于后续研究的评价框架。'),
('最终 Demo','最后这一页预留给最终 Demo 视频。视频建议控制在十五到三十秒，最好包含静态原图、轻微视差、一次触摸拖拽，以及深度或图层的辅助画面。这个项目的结论不在于宣称已经完成完整产品，而在于验证一条从 AI 深度到可控视觉呈现的工作流。谢谢各位老师。')]
doc=Document(); sec=doc.sections[0]; sec.top_margin=Inches(.75); sec.bottom_margin=Inches(.7); sec.left_margin=Inches(.85); sec.right_margin=Inches(.85)
styles=doc.styles; styles['Normal'].font.name='PingFang SC'; styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'),'PingFang SC'); styles['Normal'].font.size=Pt(12); styles['Normal'].font.color.rgb=RGBColor(30,42,58)
title=doc.add_paragraph(style='Title'); title.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=title.add_run('开题策划演讲稿'); r.font.name='PingFang SC'; r._element.rPr.rFonts.set(qn('w:eastAsia'),'PingFang SC'); r.font.color.rgb=RGBColor(0,0,0)
p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;run=p.add_run('基于 AI 深度估计的游戏角色海报 2.5D 空间重建与交互式动态呈现');run.font.size=Pt(14);run.bold=True
p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;run=p.add_run('北京电影学院影视技术课程｜预计时长：8–10 分钟');run.font.size=Pt(10);run.font.color.rgb=RGBColor(90,90,90)
for i,(heading,body) in enumerate(slides,1):
    doc.add_page_break()
    h=doc.add_paragraph(style='Heading 1');r=h.add_run(f'{i:02d}  {heading}');r.font.name='PingFang SC';r._element.rPr.rFonts.set(qn('w:eastAsia'),'PingFang SC');r.font.color.rgb=RGBColor(0,0,0)
    q=doc.add_paragraph();q.paragraph_format.space_after=Pt(8);rr=q.add_run('讲述稿');rr.bold=True;rr.font.color.rgb=RGBColor(30,94,150)
    p=doc.add_paragraph(body);p.paragraph_format.line_spacing=1.55;p.paragraph_format.space_after=Pt(12)
    if i in [5,9,13]:
        p=doc.add_paragraph();p.paragraph_format.space_before=Pt(8);rr=p.add_run('媒体提示：');rr.bold=True;rr.font.color.rgb=RGBColor(30,94,150);p.add_run('请在正式汇报前替换本页对应的海报、深度图、截图或视频。')
doc.save(out)
