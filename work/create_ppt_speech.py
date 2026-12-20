from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

out='outputs/基于AI深度估计的游戏角色海报2_5D空间重建演讲稿.docx'
slides=[
('01 封面', '各位老师好，我是胡晨宇。今天汇报的题目是《基于 AI 深度估计的游戏角色海报 2.5D 空间重建与交互式动态呈现》。这是影视智能制作课程中的研究型前期策划。我希望以一张游戏角色海报为案例，探索如何把静态的 Key Art 转化为可以在手机端轻量交互的空间化画面。'),
('02 研究背景与项目动机', '静态的游戏海报或者摄影作品往往拥有强烈的空间设计和镜头感，但在手机端通常只能以平面图片观看。本项目希望在保留原有构图和美术风格的基础上，为画面增加可感知的空间层次，以及轻量、自然的交互体验。这里的目标不是把一张海报完整地变成三维模型，而是让观众在拖动或轻微移动设备时，感受到人物、前景和环境之间的距离关系。'),
('03 核心问题', '真正的难点在于，AI 预测出来的深度，不等于可以直接用于视觉呈现的深度。Depth Anything V2 给出的是单张图像的相对深度，它会受到语义先验和训练数据的影响。对于风格化游戏海报，人物边缘、发丝、武器、半透明特效，以及被人物挡住的背景都容易产生错误。如果直接把深度图放进 WebGL，往往会看到边缘粘连、前后关系错误或移动后露空。因此，本项目把模型结果视为起点，而不是最终答案。'),
('04 项目目标与研究内容', '项目的目标是建立一条可解释、可修订的 2.5D 海报生产流程。第一步，用 Depth Anything V2 生成初始深度。第二步，对模型输出做 Error Analysis，记录人物、材质和遮挡关系的问题。第三步，根据镜头构图和视觉需求进行 Artistic Depth Refinement。最后，把修订后的深度和分层素材放进 Three.js 或 WebGL，实现小幅视差和互动。整个过程会以一张实际海报为案例留下记录，便于后续复盘。'),
('05 案例素材', '这一页展示本次案例的素材选择标准。我会优先选择前景、人物和背景关系较清晰的风格化海报。具体观察人物主体是否完整，发丝和服装边缘是否复杂，武器或道具是否跨越多个层级，特效是否带有透明和发光，以及背景在移动后是否可能露空。这样选择的原因是，这些区域正是单目深度估计最容易出现视觉问题的地方，也最适合用于说明修订流程的必要性。'),
('06 AI Depth 到 Artistic Depth Refinement', '在实际制作中，初始 Depth 不能直接进入渲染阶段。我的方法是先把问题标记在 Error Map 上，再针对不同对象制定修订规则。例如，人物轮廓需要保持稳定，武器需要遵从画面中的遮挡关系，半透明特效可以拆成独立的浅层，而不是完全跟随灰度深度。之后通过局部重绘、羽化、Mask 和层级重排，得到 Refined Depth。它追求的不是物理测量精度，而是在移动端观看时仍然可信、稳定、符合原画构图的视觉深度。'),
('07 AI 单目深度估计原理', '技术链的第一步是单目相对深度估计。输入是一张 RGB 海报，Depth Anything V2 输出一张灰度或伪彩的深度图。这个深度图不代表真实世界中的米或毫米，而是提供前后排序、位移幅度和分层判断的线索。因此，我会同时保存原图、深度图和可视化结果，便于后续找出模型在哪些区域判断可靠，在哪些区域需要人工修订。'),
('08 2.5D 空间重建技术方案', '完成深度修订之后，画面会被拆成背景、人物、武器或道具、前景 VFX 等有限图层，并放置在不同的 Z 轴位置上。这就是 Layered planes。对需要局部起伏的元素，例如晶体或服装，也可以使用简单网格，也就是 mesh，产生更细微的形变。渲染端由 WebGL 相机做很小的横向或纵向移动，形成视差。被遮挡区域则通过背景补画、限制移动幅度或局部遮罩来处理，从而避免露空。'),
('09 效果对比与验证示意', '这一页将用于展示原海报、AI Predicted Depth 和最终 2.5D 效果之间的关系。目前这里是验证框架，而不是提前宣称实验结论。正式演示时，我会把实际素材替换进来，重点检查四件事：人物轮廓在运动中是否稳定，遮挡关系是否合理，背景是否出现露空，以及触摸交互时画面是否仍然清晰易读。这些标准比单纯比较深度图“像不像”更贴近最终呈现。'),
('10 移动端交互与系统架构', '系统分为离线和运行时两个部分。离线阶段准备海报、深度图、Mask 和图层素材。网页运行时由 Three.js、WebGL 和必要的 Shader 负责加载和绘制。输入可以是鼠标，也可以是手机触摸拖拽，后续再考虑加入可选的陀螺仪。输出是克制的 2.5D 视差与局部动态。这里最重要的原则是限制位移幅度，因为移动幅度越大，越容易暴露遮挡区域和深度误差，也会破坏原海报的构图。'),
('11 项目计划、预期成果与研究价值', '项目计划先完成最小闭环。第一阶段生成深度图并检查素材；第二阶段完成 Artistic Depth Refinement，包括修订深度、Mask 和分层方案；第三阶段建立 Web 2.5D 原型，实现鼠标和触摸交互；第四阶段进行对比测试并整理汇报材料。预期成果不只是一个效果 Demo，还包括一套可以记录和讨论深度错误、视觉修订以及交互表现的方法。这会为后续更复杂的互动式 Key Art 研究提供一个 Pilot Study。'),
('12 技术难点、风险及解决方案', '最后是项目风险。第一，模型可能误判人物和武器的前后关系，所以需要人工标注关键对象和局部修订规则。第二，发丝、衣物与 VFX 等复杂边缘容易破碎，需要使用羽化 Mask、边缘清理和较小的位移范围。第三，移动后可能出现背景露空，需要做背景延展或使用 inpainting 作为备选。第四，移动端的纹理和特效开销有限，因此需要通过纹理降采样、分级质量和减少实时层数来控制性能。以上是我的汇报，谢谢各位老师。')]

doc=Document(); sec=doc.sections[0]; sec.top_margin=Inches(.72); sec.bottom_margin=Inches(.72); sec.left_margin=Inches(.85); sec.right_margin=Inches(.85)
normal=doc.styles['Normal']; normal.font.name='PingFang SC'; normal._element.rPr.rFonts.set(qn('w:eastAsia'),'PingFang SC'); normal.font.size=Pt(12); normal.font.color.rgb=RGBColor(32,45,62)
title=doc.add_paragraph(style='Title'); title.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=title.add_run('游戏角色海报 2 5D 空间重建演讲稿'); r.font.name='PingFang SC'; r._element.rPr.rFonts.set(qn('w:eastAsia'),'PingFang SC'); r.font.color.rgb=RGBColor(0,0,0)
sub=doc.add_paragraph(); sub.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=sub.add_run('基于 AI 深度估计的游戏角色海报 2.5D 空间重建与交互式动态呈现'); r.bold=True; r.font.size=Pt(14)
meta=doc.add_paragraph(); meta.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=meta.add_run('胡晨宇｜影视智能制作｜建议时长 8–10 分钟'); r.font.size=Pt(10); r.font.color.rgb=RGBColor(92,104,120)
for i,(heading,body) in enumerate(slides):
    doc.add_page_break()
    h=doc.add_paragraph(style='Heading 1'); r=h.add_run(heading); r.font.name='PingFang SC'; r._element.rPr.rFonts.set(qn('w:eastAsia'),'PingFang SC'); r.font.color.rgb=RGBColor(0,0,0)
    cue=doc.add_paragraph(); cue.paragraph_format.space_after=Pt(9); r=cue.add_run('讲述稿'); r.bold=True; r.font.color.rgb=RGBColor(22,99,159)
    p=doc.add_paragraph(body); p.paragraph_format.line_spacing=1.55; p.paragraph_format.space_after=Pt(10)
    note=doc.add_paragraph(); note.paragraph_format.space_before=Pt(10); r=note.add_run('提示：'); r.bold=True; r.font.color.rgb=RGBColor(22,99,159)
    if heading.startswith('05'):
        note.add_run('此页替换为实际案例海报后，再结合人物、道具与特效进行说明。')
    elif heading.startswith('09'):
        note.add_run('此页展示的是计划验证框架，正式汇报时替换为原图、深度图和实际效果截图或视频帧。')
    else:
        note.add_run('按页面重点讲述即可，无需逐字复述页面文字。')
doc.save(out)
